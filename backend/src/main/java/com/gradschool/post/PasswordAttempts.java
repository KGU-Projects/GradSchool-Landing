package com.gradschool.post;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 글·댓글 비밀번호를 무차별로 맞혀 보는 것을 막는다.
 * 같은 대상(글 또는 댓글)에 10분 안에 10번 시도해 틀리면 10분 동안 비밀번호 확인을 받지 않는다.
 * 접속 IP 는 프록시 헤더로 위조할 수 있으므로 대상 기준으로 센다.
 * 시도는 비밀번호를 확인하기 전에 먼저 한 번으로 세고(acquire), 맞으면 기록을 지운다(succeed).
 * 그래서 요청을 동시에 많이 보내도 확인까지 가는 것은 최대 10번이다.
 */
@Component
public class PasswordAttempts {
    static final int MAX_FAILURES = 10;
    static final long WINDOW_MS = 10 * 60 * 1000L;

    private record Entry(int attempts, long since, long lockedUntil) {}

    private final Map<String, Entry> entries = new ConcurrentHashMap<>();
    private final Clock clock;
    private final int maxFailures;
    private final long windowMs;
    private final String lockedMessage;

    public PasswordAttempts() { this(Clock.systemUTC()); }
    PasswordAttempts(Clock clock) {
        this(clock, MAX_FAILURES, WINDOW_MS, "비밀번호를 여러 번 틀렸습니다. 10분 뒤에 다시 시도해 주세요.");
    }
    /** 다른 기준(예: 관리자 로그인)으로 쓸 때. windowMs 안에 maxFailures 번 시도하면 windowMs 동안 잠근다. */
    public PasswordAttempts(Clock clock, int maxFailures, long windowMs, String lockedMessage) {
        this.clock = clock; this.maxFailures = maxFailures; this.windowMs = windowMs; this.lockedMessage = lockedMessage;
    }

    /** 시도 한 번을 예약한다. 이미 잠겨 있으면 429 를 던진다. */
    public void acquire(String key) {
        long now = clock.millis();
        if (entries.size() > 10_000) entries.values().removeIf(x -> x.lockedUntil() < now && x.since() + windowMs < now);
        // 아무 값이나 보내 기록을 늘려도 메모리가 넘치지 않게, 그래도 많으면 잠기지 않은 기록부터 버린다
        if (entries.size() > 100_000) entries.values().removeIf(x -> x.lockedUntil() < now);
        boolean[] locked = {false};
        entries.compute(key, (k, e) -> {
            if (e != null && e.lockedUntil() > now) { locked[0] = true; return e; }  // 잠금 중이면 그대로 유지
            if (e == null || e.since() + windowMs < now) e = new Entry(0, now, 0);    // 기간이 지나면 새로 센다
            int n = e.attempts() + 1;
            return new Entry(n, e.since(), n >= maxFailures ? now + windowMs : 0);
        });
        if (locked[0])
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, lockedMessage);
    }

    /** 비밀번호가 맞으면 지금까지의 기록을 지운다. */
    public void succeed(String key) { entries.remove(key); }
}
