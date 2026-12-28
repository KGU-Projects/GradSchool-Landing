import { useRef, useState } from 'react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { Placeholder } from '@tiptap/extensions'

// 게시판 글쓰기 에디터. 기본 서식(굵게·기울임·밑줄·취소선, 소제목, 목록, 인용, 링크)과
// 관리자에게만 사진 넣기를 준다. 저장할 때 서버가 허용한 태그만 남기므로 여기 기능을 늘리면 PostHtml 도 함께 고친다.
const MARKS = [
  ['bold', '굵게', 'toggleBold'],
  ['italic', '기울임', 'toggleItalic'],
  ['underline', '밑줄', 'toggleUnderline'],
  ['strike', '취소선', 'toggleStrike'],
]
const BLOCKS = [
  ['소제목', (c) => c.toggleHeading({ level: 2 }), (e) => e.isActive('heading', { level: 2 })],
  ['작은 제목', (c) => c.toggleHeading({ level: 3 }), (e) => e.isActive('heading', { level: 3 })],
  ['글머리 목록', (c) => c.toggleBulletList(), (e) => e.isActive('bulletList')],
  ['번호 목록', (c) => c.toggleOrderedList(), (e) => e.isActive('orderedList')],
  ['인용', (c) => c.toggleBlockquote(), (e) => e.isActive('blockquote')],
]

// 예전 글(줄바꿈만 있는 글자)을 에디터 문단으로 바꾼다
export const textToHtml = (text) => text.split('\n')
  .map((l) => `<p>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`).join('')

export default function RichEditor({ initial, onChange, onUploadImage, placeholder = '내용을 입력하세요' }) {
  const fileRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState('')
  const allowImages = !!onUploadImage

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false, codeBlock: false, horizontalRule: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https', protocols: ['mailto'] },
      }),
      Placeholder.configure({ placeholder }),
      // 사진은 관리자만. 빠지면 붙여 넣은 사진도 에디터에 들어오지 않는다
      ...(allowImages ? [Image.configure({ allowBase64: false })] : []),
    ],
    content: initial,
    editorProps: { attributes: { class: 'prose rte__area', role: 'textbox', 'aria-multiline': 'true', 'aria-label': '내용' } },
    onUpdate: ({ editor: ed }) => onChange(ed.getHTML(), { empty: ed.isEmpty, hasImage: ed.getHTML().includes('<img') }),
  })

  const state = useEditorState({
    editor,
    selector: ({ editor: ed }) => ed && ({
      ...Object.fromEntries(MARKS.map(([m]) => [m, ed.isActive(m)])),
      ...Object.fromEntries(BLOCKS.map(([label, , isOn]) => [label, isOn(ed)])),
      link: ed.isActive('link'),
      canUndo: ed.can().undo(), canRedo: ed.can().redo(),
    }),
  })
  if (!editor || !state) return null

  const run = (fn) => fn(editor.chain().focus()).run()
  const setLink = () => {
    const prev = editor.getAttributes('link').href || ''
    const url = window.prompt('연결할 주소를 입력하세요. 비우면 링크를 지웁니다.', prev)
    if (url === null) return
    const v = url.trim()
    if (!v) return run((c) => c.extendMarkRange('link').unsetLink())
    const href = /^(https?:\/\/|mailto:)/i.test(v) ? v : `https://${v}`
    run((c) => c.extendMarkRange('link').setLink({ href }))
  }
  const addImages = async (e) => {
    const files = [...e.target.files]
    e.target.value = ''
    setErr(''); setUploading(true)
    try {
      for (const file of files) {
        if (file.size > 20 * 1048576) throw new Error(`'${file.name}'은(는) 20MB를 넘어 올릴 수 없습니다.`)
        const url = await onUploadImage(file)
        editor.chain().focus().setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, '') }).createParagraphNear().run()
      }
    } catch (e2) { setErr(e2.message) } finally { setUploading(false) }
  }

  const btn = (label, onClick, on, disabled) => (
    <button key={label} type="button" className={on ? 'on' : ''} aria-pressed={on === undefined ? undefined : on} disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} onClick={onClick}>{label}</button>
  )
  return (
    <div className="rte">
      <div className="rte__bar" role="toolbar" aria-label="글 서식">
        <span>{MARKS.map(([m, label, cmd]) => btn(label, () => run((c) => c[cmd]()), state[m]))}</span>
        <span>{BLOCKS.map(([label, fn]) => btn(label, () => run(fn), state[label]))}</span>
        <span>
          {btn('링크', setLink, state.link)}
          {allowImages && btn(uploading ? '사진 올리는 중' : '사진', () => fileRef.current?.click(), undefined, uploading)}
        </span>
        <span>
          {btn('되돌리기', () => run((c) => c.undo()), undefined, !state.canUndo)}
          {btn('다시 실행', () => run((c) => c.redo()), undefined, !state.canRedo)}
        </span>
        {allowImages && <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={addImages} />}
      </div>
      <EditorContent editor={editor} />
      {err && <p className="err">{err}</p>}
    </div>
  )
}
