'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getToken } from '@/lib/auth';
import {
  adminCreatePost,
  adminGetPost,
  adminListCategories,
  adminListSeries,
  adminPublishPost,
  adminUnpublishPost,
  adminUpdatePost,
} from '@/lib/api';
import type { Category, ContentType, Post, SeriesSummary } from '@/lib/types';
import { CONTENT_TYPE_LABELS } from '@/lib/types';
import RichTextToolbar from './RichTextToolbar';
import editorStyles from './PostEditorForm.module.css';
import adminStyles from '@/app/admin/admin.module.css';

const TYPES: ContentType[] = ['story', 'poetry', 'thought', 'essay', 'quote'];

export default function PostEditorForm({ postId }: { postId?: string }) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [loaded, setLoaded] = useState(!postId);
  const [saving, setSaving] = useState(false);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<ContentType>('thought');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [seriesId, setSeriesId] = useState('');
  const [chapterNumber, setChapterNumber] = useState('');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<'draft' | 'scheduled' | 'published'>('draft');
  const [scheduledFor, setScheduledFor] = useState('');

  const [categories, setCategories] = useState<Category[]>([]);
  const [seriesList, setSeriesList] = useState<SeriesSummary[]>([]);
  const [currentPost, setCurrentPost] = useState<Post | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    adminListCategories(token).then(setCategories).catch(() => {});
    adminListSeries(token).then(setSeriesList).catch(() => {});
    if (postId) {
      adminGetPost(token, postId).then((post) => {
        setCurrentPost(post);
        setTitle(post.title);
        setType(post.type);
        setContent(post.content);
        setExcerpt(post.excerpt || '');
        setCoverImage(post.coverImage || '');
        setCategoryId(post.categoryId || '');
        setTagsInput(post.tags.map((t) => t.name).join(', '));
        setSeriesId(post.seriesId || '');
        setChapterNumber(post.chapterNumber ? String(post.chapterNumber) : '');
        setFeatured(post.featured);
        setStatus(post.status);
        setScheduledFor(post.scheduledFor ? post.scheduledFor.slice(0, 16) : '');
        setLoaded(true);
      });
    }
  }, [postId]);

  function buildPayload(overrideStatus?: typeof status) {
    return {
      title,
      type,
      content,
      excerpt: excerpt || undefined,
      coverImage: coverImage || undefined,
      categoryId: categoryId || undefined,
      tags: tagsInput.split(',').map((t) => t.trim()).filter(Boolean),
      seriesId: seriesId || undefined,
      chapterNumber: chapterNumber ? Number(chapterNumber) : undefined,
      featured,
      status: overrideStatus || status,
      scheduledFor: status === 'scheduled' && scheduledFor ? new Date(scheduledFor).toISOString() : undefined,
    };
  }

  async function save(overrideStatus?: typeof status) {
    const token = getToken();
    if (!token || !title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = buildPayload(overrideStatus);
      let saved: Post;
      if (postId) {
        saved = await adminUpdatePost(token, postId, payload);
      } else {
        saved = await adminCreatePost(token, payload);
      }
      if (overrideStatus === 'published' && saved.status !== 'published') {
        saved = await adminPublishPost(token, saved.id);
      }
      setSavedNote(overrideStatus === 'published' ? 'Published.' : 'Saved.');
      setTimeout(() => setSavedNote(null), 2500);
      if (!postId) {
        router.push(`/admin/posts/${saved.id}/edit`);
      } else {
        setCurrentPost(saved);
        setStatus(saved.status);
      }
    } catch (e: any) {
      setError(e?.message || 'Something went wrong saving this post.');
    } finally {
      setSaving(false);
    }
  }

  async function unpublish() {
    const token = getToken();
    if (!token || !postId) return;
    const saved = await adminUnpublishPost(token, postId);
    setCurrentPost(saved);
    setStatus(saved.status);
  }

  if (!loaded) return <p className={adminStyles.emptyState}>Loading…</p>;

  return (
    <div>
      <div className={adminStyles.pageHead}>
        <h1 className={adminStyles.pageTitle}>{postId ? 'Edit post' : 'New post'}</h1>
        {currentPost?.status === 'published' && (
          <Link href={`/writing/${currentPost.slug}`} target="_blank" className="sans" style={{ fontSize: '0.85rem' }}>
            View live →
          </Link>
        )}
      </div>

      {error && <p className={adminStyles.error}>{error}</p>}
      {savedNote && <p className={editorStyles.savedNote}>{savedNote}</p>}

      <div className={editorStyles.layout}>
        <div className={editorStyles.main}>
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <button type="button" className={editorStyles.previewToggle} onClick={() => setPreview((p) => !p)}>
            {preview ? 'Back to editing' : 'Preview'}
          </button>

          {preview ? (
            <div className="prose" style={{ border: '1px solid var(--rule)', padding: '1.5rem', borderRadius: 2 }} dangerouslySetInnerHTML={{ __html: content }} />
          ) : (
            <div className="field">
              <label htmlFor="content">Content</label>
              <RichTextToolbar textareaRef={textareaRef} value={content} onChange={setContent} />
              <textarea
                id="content"
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write in HTML - use the toolbar above for headings, bold, links, images, audio, video, and dividers."
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="excerpt">Excerpt (optional — auto-generated if left blank)</label>
            <textarea id="excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} style={{ minHeight: '4rem' }} />
          </div>
        </div>

        <div className={editorStyles.sidebar}>
          <div className={editorStyles.sidebarCard}>
            <p className={editorStyles.sidebarCardTitle}>Publish</p>
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
              </select>
            </div>
            {status === 'scheduled' && (
              <div className="field">
                <label htmlFor="scheduledFor">Publish at</label>
                <input
                  id="scheduledFor"
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                />
              </div>
            )}
            <label className={editorStyles.checkboxRow}>
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
              Featured on homepage
            </label>

            <div className={editorStyles.actions}>
              <button className="btn btn-secondary btn-small sans" disabled={saving} onClick={() => save('draft')}>
                Save draft
              </button>
              <button className="btn btn-primary btn-small sans" disabled={saving} onClick={() => save('published')}>
                Publish
              </button>
              {currentPost?.status === 'published' && (
                <button className="btn btn-danger btn-small sans" disabled={saving} onClick={unpublish}>
                  Unpublish
                </button>
              )}
            </div>
          </div>

          <div className={editorStyles.sidebarCard}>
            <p className={editorStyles.sidebarCardTitle}>Organize</p>
            <div className="field">
              <label htmlFor="type">Type</label>
              <select id="type" value={type} onChange={(e) => setType(e.target.value as ContentType)}>
                {TYPES.map((t) => (
                  <option key={t} value={t}>{CONTENT_TYPE_LABELS[t]}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="category">Category</label>
              <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="tags">Tags (comma-separated)</label>
              <input id="tags" type="text" value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} />
            </div>
          </div>

          <div className={editorStyles.sidebarCard}>
            <p className={editorStyles.sidebarCardTitle}>Series</p>
            <div className="field">
              <label htmlFor="series">Series</label>
              <select id="series" value={seriesId} onChange={(e) => setSeriesId(e.target.value)}>
                <option value="">Not part of a series</option>
                {seriesList.map((s) => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>
            {seriesId && (
              <div className="field">
                <label htmlFor="chapterNumber">Chapter number</label>
                <input
                  id="chapterNumber"
                  type="number"
                  min={1}
                  value={chapterNumber}
                  onChange={(e) => setChapterNumber(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className={editorStyles.sidebarCard}>
            <p className={editorStyles.sidebarCardTitle}>Cover image</p>
            <div className="field">
              <label htmlFor="coverImage">Image URL (from Media library)</label>
              <input id="coverImage" type="text" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} placeholder="/media-files/…" />
            </div>
            {coverImage && <img src={coverImage} alt="" style={{ width: '100%', borderRadius: 2 }} />}
            <Link href="/admin/media" className="sans" style={{ fontSize: '0.78rem' }}>Open media library</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
