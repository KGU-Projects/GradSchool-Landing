package com.gradschool.post;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** 게시글 첨부파일. 이름과 크기는 업로드할 때 서버가 기록한 값을 복사해 둔다. */
@Embeddable
public class Attachment {
    @Column(nullable = false) private String url;
    @Column(nullable = false) private String name;
    private long size;

    protected Attachment() {}
    public Attachment(String url, String name, long size) { this.url = url; this.name = name; this.size = size; }
    public String getUrl() { return url; }
    public String getName() { return name; }
    public long getSize() { return size; }
}
