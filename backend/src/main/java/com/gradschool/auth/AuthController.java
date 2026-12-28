package com.gradschool.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import jakarta.servlet.http.HttpServletRequest;
import java.security.Principal;
import java.time.Instant;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Logger log = LoggerFactory.getLogger(AuthController.class);
    record LoginRequest(@NotBlank @Size(max = 64) String username, @NotBlank @Size(max = 128) String password) {}
    record PasswordChange(@NotBlank String currentPassword, @NotBlank @Size(min = 8) String newPassword) {}

    private final AdminUserRepository repo;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final LoginAttempts attempts;

    public AuthController(AdminUserRepository repo, PasswordEncoder encoder, JwtService jwt, LoginAttempts attempts) {
        this.repo = repo; this.encoder = encoder; this.jwt = jwt; this.attempts = attempts;
    }

    /** 같은 아이디·주소로 5번, 아이디 전체로 30번 틀리면 15분 동안 막는다(LoginAttempts). 성공·실패·잠금은 접속 주소와 함께 로그에 남긴다. */
    @PostMapping("/login")
    public Map<String, String> login(@Valid @RequestBody LoginRequest req, HttpServletRequest http) {
        String name = req.username().trim();
        String ip = LoginAttempts.clientIp(http);
        String who = "user=" + LoginAttempts.forLog(name) + " ip=" + ip;
        AdminUser account = repo.findByUsername(name).orElse(null);
        String key = account == null ? null : account.getUsername();
        try {
            attempts.acquire(key, ip);
        } catch (ResponseStatusException locked) {
            log.warn("관리자 로그인 차단(시도 초과) {}", who);
            throw locked;
        }
        AdminUser u = account != null && encoder.matches(req.password(), account.getPasswordHash()) ? account : null;
        if (u == null) {
            log.warn("관리자 로그인 실패 {}", who);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 올바르지 않습니다.");
        }
        attempts.succeed(key, ip);
        log.info("관리자 로그인 성공 {}", who);
        return Map.of("token", jwt.issue(u.getUsername()), "username", u.getUsername());
    }

    @GetMapping("/me")
    public Map<String, String> me(Principal p) {
        return Map.of("username", p.getName());
    }

    /** 비밀번호를 바꾸면 다른 곳의 로그인은 모두 끊기고, 지금 화면에서 쓸 새 토큰을 돌려준다. */
    @PutMapping("/password")
    public Map<String, String> changePassword(Principal p, @Valid @RequestBody PasswordChange req, HttpServletRequest http) {
        AdminUser u = repo.findByUsername(p.getName()).orElseThrow();
        if (!encoder.matches(req.currentPassword(), u.getPasswordHash()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "현재 비밀번호가 일치하지 않습니다.");
        u.changePassword(encoder.encode(req.newPassword()), Instant.now());
        repo.save(u);
        log.info("관리자 비밀번호 변경 user={} ip={}", LoginAttempts.forLog(u.getUsername()), LoginAttempts.clientIp(http));
        return Map.of("token", jwt.issue(u.getUsername()));
    }
}
