package com.gradschool.post;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

/** 관리자 화면의 게시판 관리: 전체 댓글 목록, 상단 고정. 글·댓글 삭제는 /api/posts 의 삭제 API 를 관리자 권한으로 쓴다. */
@RestController
@RequestMapping("/api/admin")
public class AdminBoardController {
    record AdminComment(Long id, Long postId, String postTitle, String author, String content, LocalDateTime createdAt) {}
    record PinRequest(@NotNull Boolean pinned) {}

    private final PostRepository posts;
    private final CommentRepository comments;

    public AdminBoardController(PostRepository posts, CommentRepository comments) {
        this.posts = posts; this.comments = comments;
    }

    @GetMapping("/comments")
    @Transactional(readOnly = true)
    public Page<AdminComment> comments(@RequestParam(defaultValue = "0") int page,
                                       @RequestParam(defaultValue = "20") int size) {
        return comments.findRecent(PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50)))
                .map(c -> new AdminComment(c.getId(), c.getPost().getId(), c.getPost().getTitle(), c.getAuthor(),
                        c.getContent(), c.getCreatedAt()));
    }

    @PutMapping("/posts/{id}/pinned")
    @Transactional
    public void pin(@PathVariable Long id, @Valid @RequestBody PinRequest r) {
        Post p = posts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없습니다."));
        p.setPinned(r.pinned());
    }
}
