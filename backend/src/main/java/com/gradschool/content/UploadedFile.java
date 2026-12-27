package com.gradschool.content;

import jakarta.persistence.*;

/**
 * 업로드 파일의 정보. 내용은 app.upload-dir 이 있으면 그 폴더(서버 디스크·볼륨)에,
 * 없으면 data 컬럼(DB)에 저장한다. 무료 호스팅처럼 디스크가 휘발성인 곳은 DB 방식을 쓴다.
 */
@Entity
public class UploadedFile {
    @Id
    private String id;
    @Column(nullable = false)
    private String contentType;
    private String originalName;
    private Long size;
    @Column(columnDefinition = "bytea")
    private byte[] data;

    protected UploadedFile() {}
    public UploadedFile(String id, String contentType, String originalName, long size, byte[] data) {
        this.id = id; this.contentType = contentType; this.originalName = originalName; this.size = size; this.data = data;
    }
    public String getId() { return id; }
    public String getContentType() { return contentType; }
    public String getOriginalName() { return originalName; }
    public Long getSize() { return size; }
    public byte[] getData() { return data; }
}
