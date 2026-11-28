export type UserRole = 'user' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  interests: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface NoteOwnerSummary {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Note {
  _id: string;
  title: string;
  content: string;
  owner: string | NoteOwnerSummary;
  createdAt: string;
  updatedAt: string;
}

export interface PostAuthorSummary {
  _id: string;
  name: string;
  interests?: string[];
}

export interface Post {
  _id: string;
  title: string;
  body: string;
  author: string | PostAuthorSummary;
  createdAt: string;
  updatedAt: string;
}

export interface UserSearchHit {
  _id: string;
  name: string;
}

export interface InterestGroup {
  interest: string;
  userCount: number;
  users: Array<{ _id: string; name: string }>;
}

export interface UserPostsPayload {
  user: {
    _id: string;
    name: string;
    interests: string[];
  };
  posts: Post[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface SingleResponse<T> {
  data: T;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: Array<{ field: string; message: string }>;
  };
}
