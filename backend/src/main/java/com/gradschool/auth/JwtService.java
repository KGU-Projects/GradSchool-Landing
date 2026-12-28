package com.gradschool.auth;

import com.gradschool.config.AppProperties;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

@Service
public class JwtService {
    private final SecretKey key;
    private final long ttlMs;

    public JwtService(AppProperties p) {
        this.key = Keys.hmacShaKeyFor(p.jwtSecret().getBytes(StandardCharsets.UTF_8));
        this.ttlMs = p.jwtHours() * 3600_000L;
    }

    public String issue(String username) {
        Date now = new Date();
        return Jwts.builder().subject(username).issuedAt(now)
                .expiration(new Date(now.getTime() + ttlMs)).signWith(key).compact();
    }

    public record Verified(String username, Instant issuedAt) {}

    /** 서명과 만료를 확인한다. 계정 상태(비밀번호 변경 등)는 부르는 쪽에서 확인한다. */
    public Optional<Verified> verify(String token) {
        try {
            var claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            return Optional.of(new Verified(claims.getSubject(), claims.getIssuedAt().toInstant()));
        } catch (Exception e) {
            return Optional.empty();
        }
    }
}
