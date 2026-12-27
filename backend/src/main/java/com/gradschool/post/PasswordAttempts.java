package com.gradschool.post;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 글·댓글 비밀번호를 무차별로 맞혀 보는 것을 막는다.
 * 같은 대상(글 또는 댓글)에 10분 안에 10번 틀리면 10분 동안 비밀번호 확인을 받지 않는다.
 * 접속 IP 는 프록시 헤더로 위조할 수 있으므로 대상 기준으로 센다.
 */
@Component
public class PasswordAttempts {
    static final int MAX_FAILURES = 10;
    static final long WINDOW_MS = 10 * 60 * 1000L;

    private record Entry(int failures, long since, long lockedUntil) {}

    private final Map<String, Entry> entries = new ConcurrentHashMap<>();
    private final Clock clock;

    public PasswordAttempts() { this(Clock.systemUTC()); }
    PasswordAttempts(Clock clock) { this.clock = clock; }

    /** 잠겨 있으면 429 를 던진다. */
    public void checkNotLocked(String key) {
        long now = clock.millis();
        Entry e = entries.get(key);
        if (e != null && e.lockedUntil() > now)
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "비밀번호를 여러 번 틀렸습니다. 10분 뒤에 다시 시도해 주세요.");
    }

    public void fail(String key) {
        long now = clock.millis();
        if (entries.size() > 10_000) entries.values().removeIf(x -> x.lockedUntil() < now && x.since() + WINDOW_MS < now);
        entries.compute(key, (k, e) -> {
            if (e == null || e.since() + WINDOW_MS < now) e = new Entry(0, now, 0);
            int n = e.failures() + 1;
            return new Entry(n, e.since(), n >= MAX_FAILURES ? now + WINDOW_MS : 0);
        });
    }

    public void succeed(String key) { entries.remove(key); }
}
