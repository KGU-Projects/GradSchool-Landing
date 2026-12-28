package com.gradschool.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * uploadDir 이 비어 있으면 업로드 파일을 DB 에 저장한다.
 * trustProxyIp 는 백엔드 앞에 Nginx 가 있고 백엔드가 외부에 열려 있지 않을 때만 켠다(X-Real-IP 를 접속 주소로 믿는다).
 */
@ConfigurationProperties("app")
public record AppProperties(String jwtSecret, int jwtHours, String adminUsername, String adminPassword,
                            String corsOrigins, String uploadDir, boolean trustProxyIp) {}
