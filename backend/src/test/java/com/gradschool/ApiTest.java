package com.gradschool;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.RequestBuilder;
import org.springframework.test.web.servlet.ResultActions;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** 견적 항목(관리자 인증, 게시판 권한, 업로드·첨부, 공통 오류 응답)을 실제 HTTP 흐름으로 확인한다. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:apitest;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "app.admin-username=admin", "app.admin-password=test-admin-pw", "app.trust-proxy-ip=true"})
@AutoConfigureMockMvc
class ApiTest {
    @TempDir static Path uploads;

    @DynamicPropertySource
    static void props(DynamicPropertyRegistry r) { r.add("app.upload-dir", () -> uploads.toString()); }

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    String token;

    @BeforeEach
    void login() throws Exception {
        token = read(post("/api/auth/login").contentType("application/json")
                .content("{\"username\":\"admin\",\"password\":\"test-admin-pw\"}")).get("token").asText();
    }

    @Test
    void 잘못된_비밀번호로는_로그인할_수_없다() throws Exception {
        mvc.perform(post("/api/auth/login").contentType("application/json")
                        .content("{\"username\":\"admin\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("아이디 또는 비밀번호가 올바르지 않습니다."));
    }

    @Test
    void 관리자_API는_로그인이_필요하다() throws Exception {
        mvc.perform(get("/api/admin/members")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/members").header("Authorization", "Bearer " + token)).andExpect(status().isOk());
    }

    @Test
    void 방문자는_QnA만_쓰고_자기_비밀번호로만_지운다() throws Exception {
        mvc.perform(post("/api/posts").contentType("application/json")
                        .content(body(Map.of("category", "NOTICE", "title", "t", "content", "c", "author", "a", "password", "1234"))))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/posts").contentType("application/json")
                        .content(body(Map.of("category", "FREE", "title", "t", "content", "c", "author", "a", "password", "1234"))))
                .andExpect(status().isBadRequest());

        long id = read(post("/api/posts").contentType("application/json")
                .content(body(Map.of("category", "QNA", "title", "질문", "content", "내용", "author", "방문자", "password", "1234"))))
                .get("id").asLong();
        mvc.perform(delete("/api/posts/" + id).header("X-Password", "0000")).andExpect(status().isForbidden());
        mvc.perform(delete("/api/posts/" + id).header("X-Password", "1234")).andExpect(status().isNoContent());
    }

    @Test
    void 자료실_첨부파일은_디스크에_저장되고_원래_이름으로_내려받는다() throws Exception {
        byte[] pdf = "%PDF-1.4 test".getBytes();
        JsonNode up = read(multipart("/api/admin/files")
                .file(new MockMultipartFile("file", "모집요강.pdf", "application/pdf", pdf))
                .header("Authorization", "Bearer " + token));
        String url = up.get("url").asText();
        assertThat(up.get("name").asText()).isEqualTo("모집요강.pdf");
        assertThat(Files.readAllBytes(uploads.resolve(url.substring("/uploads/".length())))).isEqualTo(pdf);

        long id = read(post("/api/posts").header("Authorization", "Bearer " + token).contentType("application/json")
                .content(body(Map.of("category", "ARCHIVE", "title", "모집요강", "content", "첨부 참고", "author", "관리자",
                        "attachmentUrls", new String[]{url})))).get("id").asLong();
        mvc.perform(get("/api/posts/" + id))
                .andExpect(jsonPath("$.attachments[0].name").value("모집요강.pdf"))
                .andExpect(jsonPath("$.attachments[0].size").value(pdf.length));
        mvc.perform(get(url))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", containsString("attachment")))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(content().bytes(pdf));
    }

    @Test
    void 허용하지_않는_형식과_없는_첨부는_거부한다() throws Exception {
        mvc.perform(multipart("/api/admin/files")
                        .file(new MockMultipartFile("file", "run.exe", "application/octet-stream", new byte[]{1}))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/posts").header("Authorization", "Bearer " + token).contentType("application/json")
                        .content(body(Map.of("category", "ARCHIVE", "title", "t", "content", "c", "author", "관리자",
                                "attachmentUrls", new String[]{"/uploads/00000000-0000-0000-0000-000000000000"}))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void 관리자는_댓글을_모아_보고_글을_상단에_고정한다() throws Exception {
        long id = read(post("/api/posts").contentType("application/json")
                .content(body(Map.of("category", "QNA", "title", "질문2", "content", "내용", "author", "방문자", "password", "1234"))))
                .get("id").asLong();
        mvc.perform(post("/api/posts/" + id + "/comments").contentType("application/json")
                .content(body(Map.of("author", "댓글러", "password", "1234", "content", "댓글입니다")))).andExpect(status().isCreated());

        mvc.perform(get("/api/admin/comments").header("Authorization", "Bearer " + token))
                .andExpect(jsonPath("$.content[0].postTitle").value("질문2"))
                .andExpect(jsonPath("$.content[0].content").value("댓글입니다"));
        mvc.perform(put("/api/admin/posts/" + id + "/pinned").header("Authorization", "Bearer " + token)
                .contentType("application/json").content("{\"pinned\":true}")).andExpect(status().isOk());
        mvc.perform(get("/api/posts/" + id)).andExpect(jsonPath("$.pinned").value(true));
    }


    @Test
    void 비밀글은_작성자_비밀번호나_관리자만_본다() throws Exception {
        long id = read(post("/api/posts").contentType("application/json")
                .content(body(Map.of("category", "QNA", "title", "학비 문의", "content", "회사 이름은 비밀입니다",
                        "author", "재직자", "password", "5678", "secret", true)))).get("id").asLong();

        mvc.perform(get("/api/posts").param("category", "QNA").param("q", "학비 문의"))
                .andExpect(jsonPath("$.content[0].title").value("학비 문의"))
                .andExpect(jsonPath("$.content[0].secret").value(true))
                .andExpect(content().string(not(containsString("회사 이름은"))));
        mvc.perform(get("/api/posts").param("q", "회사 이름")).andExpect(jsonPath("$.totalElements").value(0));

        mvc.perform(get("/api/posts/" + id)).andExpect(status().isForbidden());
        mvc.perform(get("/api/posts/" + id).header("X-Password", "0000")).andExpect(status().isForbidden());
        mvc.perform(get("/api/posts/" + id).header("X-Password", "5678"))
                .andExpect(jsonPath("$.content").value("회사 이름은 비밀입니다"));
        mvc.perform(get("/api/posts/" + id).header("Authorization", "Bearer " + token))
                .andExpect(jsonPath("$.secret").value(true));

        String comment = body(Map.of("author", "남", "password", "1111", "content", "엿보기"));
        mvc.perform(post("/api/posts/" + id + "/comments").contentType("application/json").content(comment))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/posts/" + id + "/comments").header("Authorization", "Bearer " + token)
                        .contentType("application/json").content(body(Map.of("author", "관리자", "content", "답변드립니다"))))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/posts/" + id).header("X-Password", "5678"))
                .andExpect(jsonPath("$.comments[0].content").value("답변드립니다"));
    }


    @Test
    void 비밀번호를_10번_틀리면_10분간_잠긴다() throws Exception {
        long id = read(post("/api/posts").contentType("application/json")
                .content(body(Map.of("category", "QNA", "title", "잠금 확인", "content", "비밀", "author", "a",
                        "password", "2468", "secret", true)))).get("id").asLong();
        for (int i = 0; i < 10; i++)
            mvc.perform(get("/api/posts/" + id).header("X-Password", "000" + i)).andExpect(status().isForbidden());
        // 잠긴 동안에는 맞는 비밀번호도, 수정·삭제도 받지 않는다
        mvc.perform(get("/api/posts/" + id).header("X-Password", "2468"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.message").value("비밀번호를 여러 번 틀렸습니다. 10분 뒤에 다시 시도해 주세요."));
        mvc.perform(delete("/api/posts/" + id).header("X-Password", "2468")).andExpect(status().isTooManyRequests());
        // 관리자는 영향을 받지 않는다
        mvc.perform(get("/api/posts/" + id).header("Authorization", "Bearer " + token)).andExpect(status().isOk());
    }
    @Test
    void 비밀글은_QnA에만_적용된다() throws Exception {
        long id = read(post("/api/posts").header("Authorization", "Bearer " + token).contentType("application/json")
                .content(body(Map.of("category", "NOTICE", "title", "공지", "content", "c", "author", "관리자", "secret", true))))
                .get("id").asLong();
        mvc.perform(get("/api/posts/" + id)).andExpect(status().isOk()).andExpect(jsonPath("$.secret").value(false));
    }
    @Test
    void 잘못된_요청에도_공통_형식의_오류를_준다() throws Exception {
        mvc.perform(get("/api/posts").param("category", "NOPE"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
        mvc.perform(post("/api/posts").contentType("application/json").content("{broken"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
        mvc.perform(get("/api/posts/999999")).andExpect(status().isNotFound());
    }

    @Test
    void 에디터_HTML은_허용한_태그만_남기고_사진은_관리자_글에만_둔다() throws Exception {
        String img = read(multipart("/api/admin/uploads")
                .file(new MockMultipartFile("file", "a.png", "image/png", new byte[]{(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10}))
                .header("Authorization", "Bearer " + token)).get("url").asText();
        String html = "<h2>소제목</h2><p><strong>굵게</strong> <a href=\"javascript:alert(1)\">나쁜 링크</a> "
                + "<a href=\"https://www.suwon.ac.kr\">학교</a></p><script>alert(1)</script>"
                + "<p onclick=\"x()\">본문</p><img src=\"" + img + "\" alt=\"사진\"><img src=\"https://evil.example/x.png\">";

        long id = read(post("/api/posts").header("Authorization", "Bearer " + token).contentType("application/json")
                .content(body(Map.of("category", "GALLERY", "title", "행사", "content", html, "html", true, "author", "관리자"))))
                .get("id").asLong();
        String saved = read(get("/api/posts/" + id)).get("content").asText();
        assertThat(saved).contains("<h2>소제목</h2>", "<strong>굵게</strong>", "href=\"https://www.suwon.ac.kr\"",
                "rel=\"noopener noreferrer nofollow\"", "src=\"" + img + "\"")
                .doesNotContain("script", "javascript", "onclick", "evil.example");
        mvc.perform(get("/api/posts/" + id)).andExpect(jsonPath("$.html").value(true));
        mvc.perform(get("/api/posts").param("category", "GALLERY"))
                .andExpect(jsonPath("$.content[0].thumbnailUrl").value(img));

        long qna = read(post("/api/posts").contentType("application/json")
                .content(body(Map.of("category", "QNA", "title", "질문", "content", "<p>내용</p><img src=\"" + img + "\">",
                        "html", true, "author", "방문자", "password", "1234")))).get("id").asLong();
        assertThat(read(get("/api/posts/" + qna)).get("content").asText()).isEqualTo("<p>내용</p>");

        // 관리자가 쓴 비밀글의 본문 사진은 목록 썸네일로 드러나지 않는다
        read(post("/api/posts").header("Authorization", "Bearer " + token).contentType("application/json")
                .content(body(Map.of("category", "QNA", "title", "비밀 답변", "content", "<p>답</p><img src=\"" + img + "\">",
                        "html", true, "author", "관리자", "secret", true))));
        mvc.perform(get("/api/posts").param("category", "QNA").param("q", "비밀 답변"))
                .andExpect(jsonPath("$.content[0].title").value("비밀 답변"))
                .andExpect(jsonPath("$.content[0].thumbnailUrl").doesNotExist());

        mvc.perform(post("/api/posts").contentType("application/json")
                        .content(body(Map.of("category", "QNA", "title", "빈 글", "content", "<p><script>x</script></p>",
                                "html", true, "author", "방문자", "password", "1234"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void 같은_아이디로_로그인을_5번_틀리면_막는다() throws Exception {
        String wrong = body(Map.of("username", "guesser", "password", "wrong"));
        for (int i = 0; i < 5; i++)
            mvc.perform(post("/api/auth/login").contentType("application/json").content(wrong)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType("application/json").content(wrong))
                .andExpect(status().isTooManyRequests()).andExpect(jsonPath("$.message").value(containsString("15분")));
        // 다른 아이디(실제 관리자)는 영향을 받지 않는다
        mvc.perform(post("/api/auth/login").contentType("application/json")
                .content(body(Map.of("username", "admin", "password", "test-admin-pw")))).andExpect(status().isOk());
    }

    @Test
    void 밖에서_관리자_아이디로_틀려도_다른_곳의_관리자는_로그인한다() throws Exception {
        String wrong = body(Map.of("username", "admin", "password", "wrong"));
        for (int i = 0; i < 5; i++)
            mvc.perform(post("/api/auth/login").header("X-Real-IP", "203.0.113.9").contentType("application/json").content(wrong))
                    .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").header("X-Real-IP", "203.0.113.9").contentType("application/json")
                .content(body(Map.of("username", "admin", "password", "test-admin-pw")))).andExpect(status().isTooManyRequests());
        mvc.perform(post("/api/auth/login").header("X-Real-IP", "198.51.100.7").contentType("application/json")
                .content(body(Map.of("username", "admin", "password", "test-admin-pw")))).andExpect(status().isOk());
        // 한 주소에서 계속 보내도(30번 넘게) 이미 막힌 주소라 아이디 전체는 막히지 않는다
        for (int i = 0; i < 35; i++)
            mvc.perform(post("/api/auth/login").header("X-Real-IP", "203.0.113.10").contentType("application/json").content(wrong));
        mvc.perform(post("/api/auth/login").header("X-Real-IP", "198.51.100.8").contentType("application/json")
                .content(body(Map.of("username", "admin", "password", "test-admin-pw")))).andExpect(status().isOk());
        // 한 주소에서 아이디를 바꿔 가며 보내면 아이디와 상관없이 막는다
        for (int i = 0; i < 50; i++)
            mvc.perform(post("/api/auth/login").header("X-Real-IP", "203.0.113.11").contentType("application/json")
                    .content(body(Map.of("username", "spray" + i, "password", "wrong"))));
        mvc.perform(post("/api/auth/login").header("X-Real-IP", "203.0.113.11").contentType("application/json")
                .content(body(Map.of("username", "spray-last", "password", "wrong")))).andExpect(status().isTooManyRequests());
        // 너무 긴 아이디는 기록하지 않고 바로 거절한다
        mvc.perform(post("/api/auth/login").contentType("application/json")
                .content(body(Map.of("username", "x".repeat(65), "password", "p")))).andExpect(status().isBadRequest());
    }

    @Test
    void 비밀번호를_바꾸면_예전_로그인은_끊긴다() throws Exception {
        Thread.sleep(1100); // 토큰 발급 시각은 초 단위라, 기존 토큰과 변경 시각이 같은 초에 겹치지 않게 한다
        String fresh = read(put("/api/auth/password").header("Authorization", "Bearer " + token).contentType("application/json")
                .content(body(Map.of("currentPassword", "test-admin-pw", "newPassword", "changed-pw-123")))).get("token").asText();
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + fresh)).andExpect(status().isOk());
        // 다른 테스트를 위해 원래 비밀번호로 되돌린다
        read(put("/api/auth/password").header("Authorization", "Bearer " + fresh).contentType("application/json")
                .content(body(Map.of("currentPassword", "changed-pw-123", "newPassword", "test-admin-pw"))));
    }

    private String body(Object o) throws Exception { return json.writeValueAsString(o); }

    private JsonNode read(RequestBuilder rb) throws Exception {
        ResultActions r = mvc.perform(rb).andExpect(status().is2xxSuccessful());
        return json.readTree(r.andReturn().getResponse().getContentAsByteArray());
    }
}
