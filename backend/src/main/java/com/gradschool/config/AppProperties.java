package com.gradschool.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** uploadDir 이 비어 있으면 업로드 파일을 DB 에 저장한다. */
@ConfigurationProperties("app")
public record AppProperties(String jwtSecret, int jwtHours, String adminUsername, String adminPassword,
                            String corsOrigins, String uploadDir) {}
