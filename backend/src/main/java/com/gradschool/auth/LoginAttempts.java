package com.gradschool.auth;

import com.gradschool.config.AppProperties;
import com.gradschool.post.PasswordAttempts;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Clock;
import org.springframework.stereotype.Component;

/**
 * 관리자 로그인 비밀번호를 무차별로 맞혀 보는 것을 막는다. 두 기준으로 센다(15분 기준).
 * <ul>
 *   <li>아이디 + 접속 주소: 5번 시도에 틀리면 그 주소에서만 15분 동안 막는다. 밖에서 일부러 틀려도 관리자는 다른 곳에서 들어올 수 있다.</li>
 *   <li>아이디 전체: 여러 주소에서 합쳐 30번 시도하면 그 아이디를 15분 동안 막는다.</li>
 * </ul>
 * 여기에 더해 한 주소에서는 아이디와 상관없이 15분에 50번까지만 받아, 아이디를 바꿔 가며 비밀번호 확인을 계속 시키지 못하게 한다.
 * 주소 기준을 먼저 보므로, 이미 막힌 주소에서 보낸 요청은 아이디 전체 횟수를 늘리지 않는다.
 * 있는 아이디와 없는 아이디를 똑같이 세어, 막히는 모습으로 아이디가 있는지 알 수 없게 한다.
 * 접속 주소를 믿을 수 없는 곳(trustProxyIp=false, 예: 시연 서버)에서는 모든 방문자가 한 주소로 보일 수 있어
 * 주소 기준은 쓰지 않고 아이디 전체 기준만 쓴다.
 */
@Component
public class LoginAttempts {
    static final long WINDOW_MS = 15 * 60 * 1000L;
    static final int PER_CLIENT = 5;
    static final int PER_ACCOUNT = 30;
    static final int PER_IP = 50;
    private static final String LOCKED = "로그인을 여러 번 실패해 15분 동안 막았습니다. 잠시 후 다시 시도해 주세요.";

    private final PasswordAttempts perClient = new PasswordAttempts(Clock.systemUTC(), PER_CLIENT, WINDOW_MS, LOCKED);
    private final PasswordAttempts perAccount = new PasswordAttempts(Clock.systemUTC(), PER_ACCOUNT, WINDOW_MS, LOCKED);
    private final PasswordAttempts perIp = new PasswordAttempts(Clock.systemUTC(), PER_IP, WINDOW_MS, LOCKED);
    private final boolean trustProxyIp;

    public LoginAttempts(AppProperties props) { this.trustProxyIp = props.trustProxyIp(); }

    public void acquire(String username, String ip) {
        if (trustProxyIp) {
            perIp.acquire("ip:" + ip);
            perClient.acquire(key(username) + "|" + ip);
        }
        perAccount.acquire(key(username));
    }

    /** 성공하면 그 아이디의 기록만 지운다. 주소 기준(아이디 무관)은 다른 아이디 시도와 섞여 있어 지우지 않는다 */
    public void succeed(String username, String ip) {
        if (trustProxyIp) perClient.succeed(key(username) + "|" + ip);
        perAccount.succeed(key(username));
    }

    private static String key(String username) { return "user:" + username.toLowerCase(); }

    /**
     * 접속 주소. 학교 서버처럼 백엔드가 Nginx 뒤에만 있으면 Nginx 가 덮어쓰는 X-Real-IP 를 쓰고,
     * 백엔드가 바로 열려 있을 수 있는 곳에서는 위조할 수 있는 헤더 대신 실제 연결 주소를 쓴다.
     */
    public String clientIp(HttpServletRequest r) {
        String ip = trustProxyIp ? r.getHeader("X-Real-IP") : null;
        return forLog(ip == null || ip.isBlank() ? r.getRemoteAddr() : ip);
    }

    /** 로그에 남길 값. 줄바꿈 등으로 로그를 꾸미지 못하게 다른 글자로 바꾸고 길이를 자른다 */
    static String forLog(String s) {
        String v = s.replaceAll("[^\\p{L}\\p{N}._@:-]", "_");
        return v.length() > 40 ? v.substring(0, 40) + "…" : v;
    }
}
