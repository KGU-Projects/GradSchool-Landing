package com.gradschool.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * ddl-auto=update 는 기존 컬럼의 제약을 바꾸지 않으므로, 예전 버전에서 만든 DB 를 새 코드에 맞게 고친다.
 * - post.category: 분류(GALLERY)를 추가해도 저장이 거부되지 않도록 CHECK 제약을 없애고 varchar 로 바꾼다.
 * - uploaded_file.data: 디스크 저장 방식에서는 비워 두므로 NOT NULL 을 푼다.
 * 모두 여러 번 실행해도 결과가 같다.
 */
@Component
class SchemaMigration implements ApplicationRunner {
    private final JdbcTemplate jdbc;

    SchemaMigration(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Override
    public void run(ApplicationArguments args) {
        jdbc.execute("alter table post drop constraint if exists post_category_check");
        jdbc.execute("alter table post alter column category set data type varchar(255)");
        jdbc.execute("alter table uploaded_file alter column data drop not null");
    }
}
