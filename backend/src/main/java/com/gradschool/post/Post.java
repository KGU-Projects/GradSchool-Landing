package com.gradschool.post;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Post {
    public enum Category { NOTICE, FREE, QNA, ARCHIVE, GALLERY }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Category category;
    @Column(nullable = false) private String title;
    @Column(nullable = false, columnDefinition = "text") private String content;
    @Column(nullable = false) private String author;
    @Column(nullable = false) private String passwordHash;   // 익명 작성자 수정/삭제용 (관리자 글은 빈 값)
    private boolean pinned;
    /** Q&A 비밀글: 내용과 댓글은 작성자(글 비밀번호)와 관리자만 본다. 기존 글이 있는 DB 에도 컬럼을 추가할 수 있게 기본값을 둔다. */
    @Column(columnDefinition = "boolean default false not null") private boolean secret;
    /** 내용이 에디터 HTML 이면 true. 예전 글은 줄바꿈만 있는 글자(false)로 남는다. */
    @Column(columnDefinition = "boolean default false not null") private boolean html;
    private int viewCount;
    @Column(nullable = false) private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;

    /** 갤러리 사진 URL(/uploads/{id}). 첫 번째가 목록 썸네일이다. */
    @ElementCollection
    @CollectionTable(name = "post_image", joinColumns = @JoinColumn(name = "post_id"))
    @OrderColumn(name = "sort_order")
    @Column(name = "url", nullable = false)
    private List<String> imageUrls = new ArrayList<>();

    /** 새소식·자료실 첨부파일 */
    @ElementCollection
    @CollectionTable(name = "post_attachment", joinColumns = @JoinColumn(name = "post_id"))
    @OrderColumn(name = "sort_order")
    private List<Attachment> attachments = new ArrayList<>();

    @OneToMany(mappedBy = "post", cascade = CascadeType.REMOVE, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<Comment> comments = new ArrayList<>();

    public Long getId() { return id; }
    public Category getCategory() { return category; }
    public void setCategory(Category v) { category = v; }
    public String getTitle() { return title; }
    public void setTitle(String v) { title = v; }
    public String getContent() { return content; }
    public boolean isHtml() { return html; }
    public void setHtml(boolean v) { html = v; }
    public void setContent(String v) { content = v; }
    public String getAuthor() { return author; }
    public void setAuthor(String v) { author = v; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String v) { passwordHash = v; }
    public boolean isPinned() { return pinned; }
    public void setPinned(boolean v) { pinned = v; }
    public boolean isSecret() { return secret; }
    public void setSecret(boolean v) { secret = v; }
    public int getViewCount() { return viewCount; }
    public void setViewCount(int v) { viewCount = v; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime v) { updatedAt = v; }
    public List<String> getImageUrls() { return imageUrls; }
    public void setImageUrls(List<String> v) { imageUrls.clear(); imageUrls.addAll(v); }
    public List<Attachment> getAttachments() { return attachments; }
    public void setAttachments(List<Attachment> v) { attachments.clear(); attachments.addAll(v); }
    public List<Comment> getComments() { return comments; }
}
