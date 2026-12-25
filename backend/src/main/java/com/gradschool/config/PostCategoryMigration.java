package com.gradschool.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * ddl-auto=update 는 기존 테이블의 enum 제약을 갱신하지 않아, 분류(GALLERY)를 추가해도 예전 DB 에서는 저장이 거부된다.
 * PostgreSQL 은 CHECK 제약을 제거하고 H2 는 enum 컬럼을 varchar 로 바꾼다. 값 검증은 Post.Category 가 담당한다.
 */
@Component
class PostCategoryMigration implements ApplicationRunner {
    private final JdbcTemplate jdbc;

    PostCategoryMigration(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @Override
    public void run(ApplicationArguments args) {
        jdbc.execute("alter table post drop constraint if exists post_category_check");
        jdbc.execute("alter table post alter column category set data type varchar(255)");
    }
}
