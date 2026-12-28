package com.gradschool.auth;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class AdminUser {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String username;
    @Column(nullable = false)
    private String passwordHash;
    /** 비밀번호를 바꾼 시각. 이보다 먼저 발급된 로그인 토큰은 받지 않는다(예전 계정은 비어 있음). */
    private Instant passwordChangedAt;

    protected AdminUser() {}
    public AdminUser(String username, String passwordHash) { this.username = username; this.passwordHash = passwordHash; }

    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public Instant getPasswordChangedAt() { return passwordChangedAt; }
    /** 비밀번호를 바꾸고, 그 전에 발급된 로그인을 모두 끊는다 */
    public void changePassword(String h, Instant at) { this.passwordHash = h; this.passwordChangedAt = at; }
}
