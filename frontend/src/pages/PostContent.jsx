import DOMPurify from 'dompurify'

// 서버(PostHtml)가 저장할 때 이미 정리하지만, 화면에 넣기 전에 한 번 더 같은 범위로 거른다.
const ALLOWED = {
  ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'h2', 'h3', 'ul', 'ol', 'li', 'blockquote', 'a', 'img'],
  ALLOWED_ATTR: ['href', 'rel', 'target', 'src', 'alt'],
}

// 게시글 본문. 에디터로 쓴 글(html)은 서식대로, 예전 글은 줄바꿈을 살린 글자로 보여 준다.
export default function PostContent({ post }) {
  if (!post.html) return <p className="post__text">{post.content}</p>
  return <div className="prose" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content, ALLOWED) }} />
}
