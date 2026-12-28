package com.gradschool.auth;

import com.gradschool.post.PasswordAttempts;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Clock;
import org.springframework.stereotype.Component;

/**
 * 관리자 로그인 비밀번호를 무차별로 맞혀 보는 것을 막는다. 같은 아이디로 15분 안에 5번 시도해 틀리면 15분 동안 막는다.
 * 접속 주소는 바꿔 가며 시도할 수 있으므로 아이디 기준으로 센다. 잠긴 동안에는 관리자도 기다려야 한다.
 */
@Component
public class LoginAttempts {
    static final int MAX_FAILURES = 5;
    static final long WINDOW_MS = 15 * 60 * 1000L;

    private final PasswordAttempts attempts = new PasswordAttempts(Clock.systemUTC(), MAX_FAILURES, WINDOW_MS,
            "로그인을 여러 번 실패해 15분 동안 막았습니다. 잠시 후 다시 시도해 주세요.");

    public void acquire(String username) { attempts.acquire(key(username)); }
    public void succeed(String username) { attempts.succeed(key(username)); }

    private static String key(String username) { return "login:" + username.toLowerCase(); }

    /** 로그에 남길 아이디. 줄바꿈 등으로 로그를 꾸미지 못하게 다른 글자로 바꾸고 길이를 자른다 */
    static String forLog(String s) {
        String v = s.replaceAll("[^\\p{L}\\p{N}._@:-]", "_");
        return v.length() > 40 ? v.substring(0, 40) + "…" : v;
    }

    /** Nginx 가 넣어 주는 실제 접속 주소. 백엔드는 외부에 열려 있지 않아 이 헤더를 위조할 수 없다 */
    static String clientIp(HttpServletRequest r) {
        String ip = r.getHeader("X-Real-IP");
        return forLog(ip == null || ip.isBlank() ? r.getRemoteAddr() : ip);
    }
}
