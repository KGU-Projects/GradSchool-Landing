package com.gradschool.auth;

import com.gradschool.post.PasswordAttempts;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Clock;
import org.springframework.stereotype.Component;

/**
 * 관리자 로그인 비밀번호를 무차별로 맞혀 보는 것을 막는다. 두 기준으로 센다(15분 기준).
 * <ul>
 *   <li>아이디 + 접속 주소: 5번 시도에 틀리면 그 주소에서만 15분 동안 막는다. 밖에서 일부러 틀려도 관리자는 다른 곳에서 들어올 수 있다.</li>
 *   <li>아이디 전체: 주소를 바꿔 가며 30번 시도하면 그 아이디를 15분 동안 막는다.</li>
 * </ul>
 * 없는 아이디는 한 묶음으로 세어, 아무 아이디나 보내 기록을 끝없이 늘리지 못하게 한다.
 */
@Component
public class LoginAttempts {
    static final long WINDOW_MS = 15 * 60 * 1000L;
    static final int PER_CLIENT = 5;
    static final int PER_ACCOUNT = 30;
    private static final String LOCKED = "로그인을 여러 번 실패해 15분 동안 막았습니다. 잠시 후 다시 시도해 주세요.";

    private final PasswordAttempts perClient = new PasswordAttempts(Clock.systemUTC(), PER_CLIENT, WINDOW_MS, LOCKED);
    private final PasswordAttempts perAccount = new PasswordAttempts(Clock.systemUTC(), PER_ACCOUNT, WINDOW_MS, LOCKED);

    /** account 는 실제 관리자 아이디, 없는 아이디면 null */
    public void acquire(String account, String ip) {
        perAccount.acquire(accountKey(account));
        perClient.acquire(accountKey(account) + "|" + ip);
    }

    public void succeed(String account, String ip) {
        perAccount.succeed(accountKey(account));
        perClient.succeed(accountKey(account) + "|" + ip);
    }

    private static String accountKey(String account) { return account == null ? "unknown" : "user:" + account; }

    /** 로그에 남길 값. 줄바꿈 등으로 로그를 꾸미지 못하게 다른 글자로 바꾸고 길이를 자른다 */
    static String forLog(String s) {
        String v = s.replaceAll("[^\\p{L}\\p{N}._@:-]", "_");
        return v.length() > 40 ? v.substring(0, 40) + "…" : v;
    }

    /** Nginx 가 넣어 주는 실제 접속 주소. 학교 서버에서는 백엔드가 외부에 열려 있지 않아 이 헤더를 위조할 수 없다 */
    static String clientIp(HttpServletRequest r) {
        String ip = r.getHeader("X-Real-IP");
        return forLog(ip == null || ip.isBlank() ? r.getRemoteAddr() : ip);
    }
}
