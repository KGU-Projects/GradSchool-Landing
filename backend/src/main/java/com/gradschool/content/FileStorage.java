package com.gradschool.content;

import com.gradschool.config.AppProperties;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

/** 업로드 파일 저장소. 디스크 저장을 우선하고, 예전에 DB 에 저장된 파일도 그대로 읽는다. */
@Component
public class FileStorage {
    private static final Pattern ID = Pattern.compile("[0-9a-fA-F-]{36}");

    public record Stored(UploadedFile info, byte[] bytes) {}

    private final UploadedFileRepository repo;
    private final Path dir;

    public FileStorage(UploadedFileRepository repo, AppProperties props) throws IOException {
        this.repo = repo;
        String d = props.uploadDir();
        this.dir = (d == null || d.isBlank()) ? null : Path.of(d).toAbsolutePath().normalize();
        if (dir != null) Files.createDirectories(dir);
    }

    public UploadedFile save(String contentType, String originalName, byte[] bytes) {
        String id = UUID.randomUUID().toString();
        if (dir != null) {
            try { Files.write(dir.resolve(id), bytes); } catch (IOException e) { throw new UncheckedIOException(e); }
        }
        return repo.save(new UploadedFile(id, contentType, originalName, bytes.length, dir == null ? bytes : null));
    }

    public Optional<UploadedFile> info(String id) {
        return ID.matcher(id).matches() ? repo.findById(id) : Optional.empty();
    }

    public Optional<Stored> load(String id) {
        return info(id).flatMap(f -> {
            if (f.getData() != null) return Optional.of(new Stored(f, f.getData()));
            if (dir == null) return Optional.empty();
            Path p = dir.resolve(f.getId());
            try {
                return Files.exists(p) ? Optional.of(new Stored(f, Files.readAllBytes(p))) : Optional.empty();
            } catch (IOException e) { throw new UncheckedIOException(e); }
        });
    }
}
