'use client';

import { RefObject } from 'react';
import styles from './RichTextToolbar.module.css';

type Action = { label: string; before: string; after: string; block?: boolean };

const ACTIONS: Action[] = [
  { label: 'H2', before: '<h2>', after: '</h2>' },
  { label: 'B', before: '<strong>', after: '</strong>' },
  { label: 'I', before: '<em>', after: '</em>' },
  { label: 'Quote', before: '<blockquote>', after: '</blockquote>' },
  { label: 'List', before: '<ul>\n  <li>', after: '</li>\n</ul>' },
  { label: 'Link', before: '<a href="https://">', after: '</a>' },
  { label: 'Image', before: '<img src="', after: '" alt="" />' },
  { label: 'Video', before: '<video src="', after: '" controls></video>' },
  { label: 'Audio', before: '<audio src="', after: '" controls></audio>' },
  { label: 'Divider', before: '<hr />\n', after: '' },
];

// A deliberately simple HTML-wrapping toolbar rather than a full WYSIWYG
// dependency - it inserts the same tags the reading page already knows how
// to render (see globals.css .prose rules), so what you write is exactly
// what publishes.
export default function RichTextToolbar({
  textareaRef,
  value,
  onChange,
}: {
  textareaRef: RefObject<HTMLTextAreaElement>;
  value: string;
  onChange: (v: string) => void;
}) {
  function apply(action: Action) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || (action.label === 'Divider' ? '' : 'text');
    const next = value.slice(0, start) + action.before + selected + action.after + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + action.before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  return (
    <div className={styles.toolbar}>
      {ACTIONS.map((a) => (
        <button key={a.label} type="button" className={styles.btn} onClick={() => apply(a)}>
          {a.label}
        </button>
      ))}
    </div>
  );
}
