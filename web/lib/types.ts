export type ContentType = 'story' | 'poetry' | 'thought' | 'essay' | 'quote';
export type PostStatus = 'draft' | 'scheduled' | 'published';
export type SeriesStatus = 'ongoing' | 'completed';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface SeriesSummary {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  status: SeriesStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Series extends SeriesSummary {
  chapters: Post[];
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  type: ContentType;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  status: PostStatus;
  featured: boolean;
  readingTimeMinutes: number;
  viewsCount: number;
  category: Category | null;
  categoryId: string | null;
  tags: Tag[];
  series: SeriesSummary | null;
  seriesId: string | null;
  chapterNumber: number | null;
  publishedAt: string | null;
  scheduledFor: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PostListResponse {
  items: Post[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PostDetailResponse {
  post: Post;
  previous: Post | null;
  next: Post | null;
  related: Post[];
}

export interface Media {
  id: string;
  filename: string;
  url: string;
  type: 'image' | 'audio' | 'video';
  mimeType: string;
  size: number;
  altText: string | null;
  createdAt: string;
}

export interface DashboardStats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  scheduledPosts: number;
  totalViews: number;
  mostViewed: Post[];
  recentPosts: Post[];
}

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  story: 'Story',
  poetry: 'Poetry',
  thought: 'Thought',
  essay: 'Essay',
  quote: 'Quote',
};

export const CONTENT_TYPE_PLURAL: Record<ContentType, string> = {
  story: 'Stories',
  poetry: 'Poetry',
  thought: 'Thoughts',
  essay: 'Essays',
  quote: 'Quotes',
};
