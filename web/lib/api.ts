import type {
  Category,
  DashboardStats,
  Media,
  Post,
  PostDetailResponse,
  PostListResponse,
  Series,
  SeriesSummary,
  Tag,
} from './types';

const API_URL =
<<<<<<< HEAD
  process.env.API_URL|| 'https://storry-api.vercel.app/api';
=======
  process.env.NEXT_PUBLIC_API_URL || '/api';
>>>>>>> 6235e69 (done)

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    // Public reads are server-rendered per-request; admin calls are client-side.
    cache: 'no-store',
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new ApiError(res.status, body.message || 'Request failed');
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---- Public reads ---------------------------------------------------------

export function getWriting(params: Record<string, string | number | undefined> = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  });
  const query = qs.toString();
  return request<PostListResponse>(`/writing${query ? `?${query}` : ''}`);
}

export function getFeatured(limit = 3) {
  return request<Post[]>(`/writing/featured?limit=${limit}`);
}

export function getLatest(limit = 6) {
  return request<Post[]>(`/writing/latest?limit=${limit}`);
}

export function getPostBySlug(slug: string) {
  return request<PostDetailResponse>(`/writing/${slug}`);
}

export function getSeriesList() {
  return request<SeriesSummary[]>('/series');
}

export function getSeriesBySlug(slug: string) {
  return request<Series>(`/series/${slug}`);
}

export function getCategories() {
  return request<Category[]>('/categories');
}

export function getTags() {
  return request<Tag[]>('/tags');
}

export function search(q: string) {
  return request<{ posts: Post[]; series: SeriesSummary[]; categories: Category[]; tags: Tag[] }>(
    `/search?q=${encodeURIComponent(q)}`,
  );
}

// ---- Auth -------------------------------------------------------------

export function login(email: string, password: string) {
  return request<{ accessToken: string; user: { id: string; email: string; name: string; role: string } }>(
    '/auth/login',
    { method: 'POST', body: JSON.stringify({ email, password }) },
  );
}

// ---- Admin: posts -------------------------------------------------------

export function adminListPosts(token: string, status?: string) {
  return request<Post[]>(`/admin/posts${status ? `?status=${status}` : ''}`, { token });
}

export function adminGetDrafts(token: string) {
  return request<Post[]>('/admin/posts/drafts', { token });
}

export function adminGetPost(token: string, id: string) {
  return request<Post>(`/admin/posts/${id}`, { token });
}

export function adminCreatePost(token: string, data: Record<string, unknown>) {
  return request<Post>('/admin/posts', { method: 'POST', body: JSON.stringify(data), token });
}

export function adminUpdatePost(token: string, id: string, data: Record<string, unknown>) {
  return request<Post>(`/admin/posts/${id}`, { method: 'PATCH', body: JSON.stringify(data), token });
}

export function adminPublishPost(token: string, id: string) {
  return request<Post>(`/admin/posts/${id}/publish`, { method: 'POST', token });
}

export function adminUnpublishPost(token: string, id: string) {
  return request<Post>(`/admin/posts/${id}/unpublish`, { method: 'POST', token });
}

export function adminDeletePost(token: string, id: string) {
  return request<void>(`/admin/posts/${id}`, { method: 'DELETE', token });
}

// ---- Admin: series ------------------------------------------------------

export function adminListSeries(token: string) {
  return request<SeriesSummary[]>('/admin/series', { token });
}

export function adminCreateSeries(token: string, data: Record<string, unknown>) {
  return request<SeriesSummary>('/admin/series', { method: 'POST', body: JSON.stringify(data), token });
}

export function adminUpdateSeries(token: string, id: string, data: Record<string, unknown>) {
  return request<SeriesSummary>(`/admin/series/${id}`, { method: 'PATCH', body: JSON.stringify(data), token });
}

export function adminDeleteSeries(token: string, id: string) {
  return request<void>(`/admin/series/${id}`, { method: 'DELETE', token });
}

// ---- Admin: categories & tags --------------------------------------------

export function adminListCategories(token: string) {
  return request<Category[]>('/admin/categories', { token });
}
export function adminCreateCategory(token: string, name: string, description?: string) {
  return request<Category>('/admin/categories', { method: 'POST', body: JSON.stringify({ name, description }), token });
}
export function adminDeleteCategory(token: string, id: string) {
  return request<void>(`/admin/categories/${id}`, { method: 'DELETE', token });
}

export function adminListTags(token: string) {
  return request<Tag[]>('/admin/tags', { token });
}
export function adminCreateTag(token: string, name: string) {
  return request<Tag>('/admin/tags', { method: 'POST', body: JSON.stringify({ name }), token });
}
export function adminDeleteTag(token: string, id: string) {
  return request<void>(`/admin/tags/${id}`, { method: 'DELETE', token });
}

// ---- Admin: media ---------------------------------------------------------

export function adminListMedia(token: string, type?: string) {
  return request<Media[]>(`/admin/media${type ? `?type=${type}` : ''}`, { token });
}

export async function adminUploadMedia(token: string, file: File, altText?: string) {
  const form = new FormData();
  form.append('file', file);
  if (altText) form.append('altText', altText);
  const res = await fetch(`${API_URL}/admin/media`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) throw new ApiError(res.status, 'Upload failed');
  return res.json() as Promise<Media>;
}

export function adminDeleteMedia(token: string, id: string) {
  return request<void>(`/admin/media/${id}`, { method: 'DELETE', token });
}

// ---- Admin: dashboard -----------------------------------------------------

export function adminGetDashboard(token: string) {
  return request<DashboardStats>('/admin/dashboard', { token });
}

export function mediaFileUrl(path: string) {
  // API_URL ends in /api - media is served one level up, at /media-files/...
  return `${API_URL.replace(/\/api\/?$/, '')}${path}`;
}

export { API_URL, ApiError };
