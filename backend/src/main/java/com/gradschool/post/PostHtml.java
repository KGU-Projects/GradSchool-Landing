package com.gradschool.post;

import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.safety.Safelist;

/**
 * 게시판 에디터가 보낸 HTML 을 저장 전에 정리한다.
 * 허용: 문단·줄바꿈, 굵게·기울임·밑줄·취소선, 소제목(h2·h3), 목록, 인용, 링크(http·https·mailto), 사진.
 * 사진은 이 서버에 올린 파일(/uploads/{id})만 허용하고, 관리자가 아니면 모두 지운다.
 */
final class PostHtml {
    private static final Pattern UPLOAD_SRC = Pattern.compile("/uploads/[0-9a-fA-F-]{36}");
    private static final Pattern FIRST_IMG = Pattern.compile("<img[^>]*\\ssrc=\"(/uploads/[0-9a-fA-F-]{36})\"");

    private static final Safelist SAFELIST = new Safelist()
            .addTags("p", "br", "strong", "b", "em", "i", "u", "s", "h2", "h3", "ul", "ol", "li", "blockquote", "a", "img")
            .addAttributes("a", "href")
            .addProtocols("a", "href", "http", "https", "mailto")
            .addEnforcedAttribute("a", "rel", "noopener noreferrer nofollow")
            .addEnforcedAttribute("a", "target", "_blank")
            .addAttributes("img", "src", "alt");

    private PostHtml() {}

    static String sanitize(String html, boolean allowImages) {
        Document doc = Jsoup.parseBodyFragment(Jsoup.clean(html, "", SAFELIST, new Document.OutputSettings().prettyPrint(false)));
        for (Element img : doc.select("img")) {
            if (!allowImages || !UPLOAD_SRC.matcher(img.attr("src")).matches()) img.remove();
        }
        doc.outputSettings().prettyPrint(false);
        return doc.body().html();
    }

    /** 글자도 사진도 없으면 빈 글로 본다 */
    static boolean isEmpty(String html) {
        Document doc = Jsoup.parseBodyFragment(html);
        return doc.body().text().isBlank() && doc.select("img").isEmpty();
    }

    /** 목록 썸네일용 본문 첫 사진 */
    static Optional<String> firstImage(String html) {
        Matcher m = FIRST_IMG.matcher(html);
        return m.find() ? Optional.of(m.group(1)) : Optional.empty();
    }
}
