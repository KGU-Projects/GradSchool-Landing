package com.gradschool.post;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicLong;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PasswordAttemptsTest {
    private final AtomicLong now = new AtomicLong(1_000_000);
    private final PasswordAttempts attempts = new PasswordAttempts(new Clock() {
        public ZoneOffset getZone() { return ZoneOffset.UTC; }
        public Clock withZone(ZoneId z) { return this; }
        public Instant instant() { return Instant.ofEpochMilli(now.get()); }
    });

    @Test
    void 잠금은_10분_뒤에_풀린다() {
        for (int i = 0; i < PasswordAttempts.MAX_FAILURES; i++) attempts.fail("post:1");
        assertThatThrownBy(() -> attempts.checkNotLocked("post:1")).isInstanceOf(ResponseStatusException.class);
        assertThatCode(() -> attempts.checkNotLocked("post:2")).doesNotThrowAnyException();
        now.addAndGet(PasswordAttempts.WINDOW_MS + 1);
        assertThatCode(() -> attempts.checkNotLocked("post:1")).doesNotThrowAnyException();
    }

    @Test
    void 성공하면_틀린_횟수를_지운다() {
        for (int i = 0; i < PasswordAttempts.MAX_FAILURES - 1; i++) attempts.fail("post:1");
        attempts.succeed("post:1");
        attempts.fail("post:1");
        assertThatCode(() -> attempts.checkNotLocked("post:1")).doesNotThrowAnyException();
    }
}
