package com.gradschool.post;

import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PasswordAttemptsTest {
    private final AtomicLong now = new AtomicLong(1_000_000);
    private final PasswordAttempts attempts = new PasswordAttempts(new Clock() {
        public ZoneOffset getZone() { return ZoneOffset.UTC; }
        public Clock withZone(ZoneId z) { return this; }
        public Instant instant() { return Instant.ofEpochMilli(now.get()); }
    });

    private void fail(int times) { for (int i = 0; i < times; i++) attempts.acquire("post:1"); }

    @Test
    void 열번_틀리면_잠기고_10분_뒤에_풀린다() {
        fail(PasswordAttempts.MAX_FAILURES);
        assertThatThrownBy(() -> attempts.acquire("post:1")).isInstanceOf(ResponseStatusException.class);
        assertThatCode(() -> attempts.acquire("post:2")).doesNotThrowAnyException();
        now.addAndGet(PasswordAttempts.WINDOW_MS + 1);
        assertThatCode(() -> attempts.acquire("post:1")).doesNotThrowAnyException();
    }

    @Test
    void 성공하면_기록을_지운다() {
        fail(PasswordAttempts.MAX_FAILURES - 1);
        attempts.succeed("post:1");
        fail(PasswordAttempts.MAX_FAILURES - 1);
        assertThatCode(() -> attempts.acquire("post:1")).doesNotThrowAnyException();
    }

    @Test
    void 기간_끝무렵에_걸린_잠금도_10분을_다_채운다() {
        fail(PasswordAttempts.MAX_FAILURES - 1);
        now.addAndGet(PasswordAttempts.WINDOW_MS - 1000);
        fail(1); // 10번째: 기간 끝무렵에 잠김
        now.addAndGet(2000); // 처음 시도로부터는 10분이 지났지만 잠긴 지는 2초
        assertThatThrownBy(() -> attempts.acquire("post:1")).isInstanceOf(ResponseStatusException.class);
    }

    @Test
    void 동시에_보내도_확인까지_가는_시도는_10번뿐이다() throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(16);
        CountDownLatch start = new CountDownLatch(1);
        AtomicInteger passed = new AtomicInteger();
        for (int i = 0; i < 200; i++) pool.submit(() -> {
            start.await();
            try { attempts.acquire("post:1"); passed.incrementAndGet(); } catch (ResponseStatusException ignored) {}
            return null;
        });
        start.countDown();
        pool.shutdown();
        assertThat(pool.awaitTermination(10, TimeUnit.SECONDS)).isTrue();
        assertThat(passed.get()).isEqualTo(PasswordAttempts.MAX_FAILURES);
    }
}
