package com.gradschool.post;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    long countByPostId(Long postId);

    @Query(value = "select c from Comment c join fetch c.post order by c.id desc", countQuery = "select count(c) from Comment c")
    Page<Comment> findRecent(Pageable pageable);
}
