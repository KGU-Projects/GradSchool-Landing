package com.gradschool.content;

import com.gradschool.content.FileStorage.Stored;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** 관리자만 올리고, 누구나 /uploads/{id} 로 내려받는다. 파일당 20MB 는 spring.servlet.multipart 가 제한한다. */
@RestController
public class UploadController {
    private static final Map<String, String> IMAGES = Map.of(
            "jpg", "image/jpeg", "jpeg", "image/jpeg", "png", "image/png", "webp", "image/webp", "gif", "image/gif");
    /** 자료실·새소식 첨부파일로 받는 형식 */
    private static final Map<String, String> DOCUMENTS = Map.ofEntries(
            Map.entry("pdf", "application/pdf"),
            Map.entry("hwp", "application/x-hwp"),
            Map.entry("hwpx", "application/hwp+zip"),
            Map.entry("doc", "application/msword"),
            Map.entry("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
            Map.entry("xls", "application/vnd.ms-excel"),
            Map.entry("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
            Map.entry("ppt", "application/vnd.ms-powerpoint"),
            Map.entry("pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation"),
            Map.entry("txt", "text/plain"),
            Map.entry("zip", "application/zip"));

    private final FileStorage storage;

    public UploadController(FileStorage storage) { this.storage = storage; }

    /** 사진(구성원 사진, 갤러리) */
    @PostMapping("/api/admin/uploads")
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        String type = IMAGES.get(ext(file));
        if (type == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이미지 파일(jpg, png, webp, gif)만 업로드할 수 있습니다.");
        return Map.of("url", url(storage.save(type, name(file), file.getBytes())));
    }

    /** 첨부파일(자료실·새소식) */
    @PostMapping("/api/admin/files")
    public Map<String, Object> attach(@RequestParam("file") MultipartFile file) throws IOException {
        String ext = ext(file);
        String type = DOCUMENTS.getOrDefault(ext, IMAGES.get(ext));
        if (type == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "첨부할 수 없는 형식입니다. (pdf, hwp, hwpx, doc, docx, xls, xlsx, ppt, pptx, txt, zip, 이미지)");
        UploadedFile f = storage.save(type, name(file), file.getBytes());
        return Map.of("url", url(f), "name", f.getOriginalName(), "size", f.getSize());
    }

    @GetMapping("/uploads/{id}")
    public ResponseEntity<byte[]> get(@PathVariable String id) {
        // 과거 "uuid.ext" 형태 URL 호환
        String key = id.contains(".") ? id.substring(0, id.lastIndexOf('.')) : id;
        Stored s = storage.load(key).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        UploadedFile f = s.info();
        boolean image = f.getContentType().startsWith("image/");
        String filename = f.getOriginalName() == null ? f.getId() : f.getOriginalName();
        ContentDisposition cd = (image ? ContentDisposition.inline() : ContentDisposition.attachment())
                .filename(filename, StandardCharsets.UTF_8).build();
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(f.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, cd.toString())
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .body(s.bytes());
    }

    private static String url(UploadedFile f) { return "/uploads/" + f.getId(); }

    private static String name(MultipartFile file) {
        String n = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        n = n.substring(Math.max(n.lastIndexOf('/'), n.lastIndexOf('\\')) + 1).strip();
        return n.length() > 200 ? n.substring(n.length() - 200) : n;
    }

    private static String ext(MultipartFile file) {
        String n = name(file);
        return n.contains(".") ? n.substring(n.lastIndexOf('.') + 1).toLowerCase() : "";
    }
}
