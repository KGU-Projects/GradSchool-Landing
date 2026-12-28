package com.gradschool.post;

import com.gradschool.content.FileStorage;
import com.gradschool.content.UploadedFile;
import com.gradschool.post.Post.Category;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * 일반 사용자는 로그인 없이 닉네임+비밀번호로 글/댓글을 작성하고, 같은 비밀번호로 수정·삭제한다.
 * 관리자는 모든 글/댓글을 삭제할 수 있고, 새소식·자료실·갤러리 작성과 상단 고정은 관리자만 가능하다.
 * 자유게시판(FREE)은 폐지되어 새 글을 받지 않는다.
 * Q&A 는 비밀글로 쓸 수 있으며, 비밀글의 내용과 댓글은 글 비밀번호(X-Password)를 아는 사람과 관리자만 본다.
 */
@RestController
@RequestMapping("/api/posts")
public class PostController {
    private static final String UPLOAD_URL = "/uploads/[0-9a-fA-F-]{36}";
    /** 글자만 있는 예전 형식 내용의 최대 길이와, 태그가 붙는 에디터 HTML 의 최대 길이 */
    private static final int MAX_TEXT = 20000;
    private static final int MAX_HTML = 100000;
    private static final Set<Category> ADMIN_ONLY = Set.of(Category.NOTICE, Category.ARCHIVE, Category.GALLERY);
    /** 첨부파일을 붙일 수 있는 분류 */
    private static final Set<Category> ATTACHABLE = Set.of(Category.NOTICE, Category.ARCHIVE);

    record PostSummary(Long id, Category category, String title, String author, boolean pinned, boolean secret,
                       int viewCount, long commentCount, LocalDateTime createdAt, String thumbnailUrl,
                       int attachmentCount) {}
    record CommentView(Long id, String author, String content, LocalDateTime createdAt) {}
    record AttachmentView(String url, String name, long size) {}
    record PostDetail(Long id, Category category, String title, String content, String author, boolean pinned, boolean secret,
                      boolean html, int viewCount, LocalDateTime createdAt, LocalDateTime updatedAt, List<String> imageUrls,
                      List<AttachmentView> attachments, List<CommentView> comments) {}

    record PostCreate(@NotNull Category category, @NotBlank @Size(max = 150) String title,
                      @NotBlank @Size(max = MAX_HTML) String content, Boolean html, @NotBlank @Size(max = 30) String author,
                      @Size(min = 4, max = 50) String password, Boolean pinned,
                      @Size(max = 20) List<@NotNull @Pattern(regexp = UPLOAD_URL) String> imageUrls,
                      @Size(max = 10) List<@NotNull @Pattern(regexp = UPLOAD_URL) String> attachmentUrls, Boolean secret) {}
    record PostUpdate(@NotBlank @Size(max = 150) String title, @NotBlank @Size(max = MAX_HTML) String content, Boolean html,
                      @Size(min = 4, max = 50) String password, Boolean pinned,
                      @Size(max = 20) List<@NotNull @Pattern(regexp = UPLOAD_URL) String> imageUrls,
                      @Size(max = 10) List<@NotNull @Pattern(regexp = UPLOAD_URL) String> attachmentUrls, Boolean secret) {}
    record CommentCreate(@NotBlank @Size(max = 30) String author, @Size(min = 4, max = 50) String password,
                         @NotBlank @Size(max = 1000) String content) {}

    private final PostRepository posts;
    private final CommentRepository comments;
    private final PasswordEncoder encoder;
    private final FileStorage storage;
    private final PasswordAttempts attempts;

    public PostController(PostRepository posts, CommentRepository comments, PasswordEncoder encoder, FileStorage storage,
                          PasswordAttempts attempts) {
        this.posts = posts; this.comments = comments; this.encoder = encoder; this.storage = storage; this.attempts = attempts;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public Page<PostSummary> list(@RequestParam(required = false) Category category,
                                  @RequestParam(required = false) String q,
                                  @RequestParam(defaultValue = "0") int page,
                                  @RequestParam(defaultValue = "10") int size) {
        // null 파라미터는 PostgreSQL 에서 bytea 로 추론되어 lower() 가 실패하므로 빈 문자열을 쓴다
        String query = (q == null || q.isBlank()) ? "" : q.trim();
        return posts.search(category, query, PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50)))
                .map(p -> new PostSummary(p.getId(), p.getCategory(), p.getTitle(), p.getAuthor(), p.isPinned(), p.isSecret(),
                        p.getViewCount(), comments.countByPostId(p.getId()), p.getCreatedAt(),
                        thumbnail(p), p.getAttachments().size()));
    }

    @GetMapping("/{id}")
    @Transactional
    public PostDetail get(@PathVariable Long id, @RequestHeader(value = "X-Password", required = false) String password,
                          Authentication auth) {
        Post p = find(id);
        checkSecret(p, password, auth);
        posts.increaseView(id);
        return new PostDetail(p.getId(), p.getCategory(), p.getTitle(), p.getContent(), p.getAuthor(), p.isPinned(), p.isSecret(),
                p.isHtml(), p.getViewCount() + 1, p.getCreatedAt(), p.getUpdatedAt(), List.copyOf(p.getImageUrls()),
                p.getAttachments().stream().map(a -> new AttachmentView(a.getUrl(), a.getName(), a.getSize())).toList(),
                p.getComments().stream().map(c -> new CommentView(c.getId(), c.getAuthor(), c.getContent(), c.getCreatedAt())).toList());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Long> create(@Valid @RequestBody PostCreate r, Authentication auth) {
        boolean admin = isAdmin(auth);
        if (r.category() == Category.FREE)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "자유게시판은 운영하지 않습니다.");
        if ((ADMIN_ONLY.contains(r.category()) || Boolean.TRUE.equals(r.pinned())) && !admin)
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "새소식·자료실·갤러리와 상단 고정은 관리자만 작성할 수 있습니다.");
        if (!admin && (r.password() == null || r.password().isBlank()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "비밀번호(4자 이상)를 입력해 주세요.");
        Post p = new Post();
        p.setCategory(r.category()); p.setTitle(r.title().trim());
        applyContent(p, r.content(), r.html(), admin);
        p.setAuthor(admin ? "관리자" : r.author().trim());
        p.setPasswordHash(encoder.encode(admin ? UUID.randomUUID().toString() : r.password()));
        p.setPinned(admin && Boolean.TRUE.equals(r.pinned()));
        applySecret(p, r.secret());
        applyImages(p, r.imageUrls());
        applyAttachments(p, r.attachmentUrls());
        return Map.of("id", posts.save(p).getId());
    }

    @PutMapping("/{id}")
    @Transactional
    public void update(@PathVariable Long id, @Valid @RequestBody PostUpdate r, Authentication auth) {
        Post p = find(id);
        authorize(auth, r.password(), p.getPasswordHash(), "post:" + id);
        p.setTitle(r.title().trim());
        applyContent(p, r.content(), r.html(), isAdmin(auth));
        if (isAdmin(auth) && r.pinned() != null) p.setPinned(r.pinned());
        if (r.secret() != null) applySecret(p, r.secret());
        applyImages(p, r.imageUrls());
        applyAttachments(p, r.attachmentUrls());
        p.setUpdatedAt(LocalDateTime.now());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, @RequestHeader(value = "X-Password", required = false) String password,
                       Authentication auth) {
        Post p = find(id);
        authorize(auth, password, p.getPasswordHash(), "post:" + id);
        posts.delete(p);
    }

    @PostMapping("/{id}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentView addComment(@PathVariable Long id, @Valid @RequestBody CommentCreate r,
                                  @RequestHeader(value = "X-Password", required = false) String postPassword, Authentication auth) {
        boolean admin = isAdmin(auth);
        Post post = find(id);
        checkSecret(post, postPassword, auth);
        if (!admin && (r.password() == null || r.password().isBlank()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "비밀번호(4자 이상)를 입력해 주세요.");
        Comment c = new Comment();
        c.setPost(post);
        c.setAuthor(admin ? "관리자" : r.author().trim());
        c.setPasswordHash(encoder.encode(admin ? UUID.randomUUID().toString() : r.password()));
        c.setContent(r.content());
        c = comments.save(c);
        return new CommentView(c.getId(), c.getAuthor(), c.getContent(), c.getCreatedAt());
    }

    @DeleteMapping("/{id}/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(@PathVariable Long id, @PathVariable Long commentId,
                              @RequestHeader(value = "X-Password", required = false) String password, Authentication auth) {
        Comment c = comments.findById(commentId).filter(x -> x.getPost().getId().equals(id))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        authorize(auth, password, c.getPasswordHash(), "comment:" + commentId);
        comments.delete(c);
    }

    /** 비밀글은 Q&A 에만 쓸 수 있다. */
    private void applySecret(Post p, Boolean secret) {
        p.setSecret(p.getCategory() == Category.QNA && Boolean.TRUE.equals(secret));
    }

    /** 비밀글은 관리자이거나 글 비밀번호가 맞을 때만 열람·댓글을 허용한다. */
    private void checkSecret(Post p, String rawPassword, Authentication auth) {
        if (!p.isSecret() || isAdmin(auth)) return;
        if (rawPassword == null || rawPassword.isBlank())
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "비밀글입니다. 작성할 때 입력한 비밀번호를 입력해 주세요.");
        if (!matches(rawPassword, p.getPasswordHash(), "post:" + p.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "비밀번호가 일치하지 않습니다.");
    }

    /** 에디터 HTML(html=true)은 허용한 태그만 남기고, 사진은 관리자 글에만 둔다. 아니면 예전처럼 글자 그대로 저장한다. */
    private static void applyContent(Post p, String content, Boolean html, boolean admin) {
        boolean isHtml = Boolean.TRUE.equals(html);
        if (!isHtml && content.length() > MAX_TEXT)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "내용은 " + MAX_TEXT + "자까지 쓸 수 있습니다.");
        String value = isHtml ? PostHtml.sanitize(content, admin) : content;
        if (isHtml && PostHtml.isEmpty(value))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "내용을 입력해 주세요.");
        // 정리하면서 링크에 rel·target 이 붙어 길어질 수 있으므로 저장할 값으로 다시 잰다
        if (value.length() > MAX_HTML)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "내용이 너무 깁니다. 나눠서 올려 주세요.");
        p.setContent(value);
        p.setHtml(isHtml);
    }

    /** 목록 썸네일: 갤러리 글만. 예전 갤러리 사진이 있으면 그 첫 장, 없으면 본문의 첫 사진 (비밀글 본문이 목록으로 새지 않게) */
    private static String thumbnail(Post p) {
        if (p.getCategory() != Category.GALLERY) return null;
        if (!p.getImageUrls().isEmpty()) return p.getImageUrls().getFirst();
        return p.isHtml() ? PostHtml.firstImage(p.getContent()).orElse(null) : null;
    }

    /**
     * 예전 갤러리 사진 목록은 갤러리에만 붙는다. 수정 요청에서 생략(null)하면 기존 사진을 유지한다.
     * 갤러리 글에는 사진이 1장 이상(예전 사진 목록 또는 본문 사진) 있어야 한다.
     */
    private void applyImages(Post p, List<String> urls) {
        if (p.getCategory() != Category.GALLERY) return;
        if (urls != null) p.setImageUrls(urls);
        if (p.getImageUrls().isEmpty() && thumbnail(p) == null)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "사진을 1장 이상 넣어 주세요.");
    }

    /** 첨부파일은 새소식·자료실에만 붙는다. 이름과 크기는 업로드 기록에서 가져온다. 생략(null)하면 기존 첨부를 유지한다. */
    private void applyAttachments(Post p, List<String> urls) {
        if (!ATTACHABLE.contains(p.getCategory()) || urls == null) return;
        p.setAttachments(urls.stream().distinct().map(u -> {
            UploadedFile f = storage.info(u.substring("/uploads/".length()))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "첨부파일을 찾을 수 없습니다. 다시 올려 주세요."));
            String name = f.getOriginalName() == null || f.getOriginalName().isBlank() ? "첨부파일" : f.getOriginalName();
            return new Attachment(u, name, f.getSize() == null ? 0 : f.getSize());
        }).toList());
    }

    private Post find(Long id) {
        return posts.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없습니다."));
    }

    private boolean isAdmin(Authentication a) {
        return a != null && a.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_ADMIN"));
    }

    private void authorize(Authentication auth, String rawPassword, String hash, String key) {
        if (isAdmin(auth)) return;
        if (rawPassword == null || rawPassword.isBlank() || hash == null || !matches(rawPassword, hash, key))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "비밀번호가 일치하지 않습니다.");
    }

    /** 비밀번호 확인. 틀린 횟수를 대상(글·댓글)별로 세어 반복 시도를 막는다. */
    private boolean matches(String rawPassword, String hash, String key) {
        attempts.acquire(key);
        boolean ok = encoder.matches(rawPassword, hash);
        if (ok) attempts.succeed(key);
        return ok;
    }
}
