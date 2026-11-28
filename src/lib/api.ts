import {
  ApiErrorBody,
  AuthPayload,
  InterestGroup,
  Note,
  PaginatedResponse,
  PaginationMeta,
  Post,
  SingleResponse,
  User,
  UserPostsPayload,
  UserRole,
  UserSearchHit,
} from '../types/api';

const rawApiUrl = import.meta.env.VITE_API_URL;
const API_BASE_URL = (rawApiUrl === undefined ? 'http://localhost:5000' : rawApiUrl).replace(
  /\/+$/,
  ''
);

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    token?: string | null;
    body?: unknown;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  const payload = text ? (JSON.parse(text) as unknown) : null;

  if (!response.ok) {
    const errBody = payload as ApiErrorBody | null;
    const detailText = errBody?.error?.details
      ?.map((d) => `${d.field ? `${d.field}: ` : ''}${d.message}`)
      .join('; ');
    const message = detailText || errBody?.error?.message || `Request failed (${response.status})`;
    throw new ApiError(response.status, errBody?.error?.code || 'REQUEST_FAILED', message);
  }

  return payload as T;
}

export const api = {
  // Auth
  register(input: { name: string; email: string; password: string; interests: string[] }) {
    return request<SingleResponse<AuthPayload>>('/api/auth/register', {
      method: 'POST',
      body: input,
    });
  },
  login(input: { email: string; password: string }) {
    return request<SingleResponse<AuthPayload>>('/api/auth/login', {
      method: 'POST',
      body: input,
    });
  },
  getMe(token: string) {
    return request<SingleResponse<User>>('/api/auth/me', { token });
  },
  updateMe(token: string, input: { name?: string; interests?: string[] }) {
    return request<SingleResponse<User>>('/api/auth/me', {
      method: 'PATCH',
      token,
      body: input,
    });
  },

  // Notes
  listMyNotes(token: string, page: number, limit = 5) {
    return request<PaginatedResponse<Note>>(`/api/notes?page=${page}&limit=${limit}`, { token });
  },
  listAllNotes(token: string, page: number, limit = 5) {
    return request<PaginatedResponse<Note>>(`/api/notes/all?page=${page}&limit=${limit}`, {
      token,
    });
  },
  createNote(token: string, input: { title: string; content: string }) {
    return request<SingleResponse<Note>>('/api/notes', {
      method: 'POST',
      token,
      body: input,
    });
  },
  updateNote(token: string, id: string, input: { title?: string; content?: string }) {
    return request<SingleResponse<Note>>(`/api/notes/${id}`, {
      method: 'PATCH',
      token,
      body: input,
    });
  },
  deleteNote(token: string, id: string) {
    return request<void>(`/api/notes/${id}`, { method: 'DELETE', token });
  },

  // User search & aggregations
  searchUsers(token: string, query: string, limit = 8) {
    const params = new URLSearchParams({ q: query.trim(), limit: String(limit) });
    return request<SingleResponse<UserSearchHit[]>>(`/api/users/search?${params.toString()}`, {
      token,
    });
  },
  getUsersByInterests(token: string, page: number, limit = 5, interest?: string) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (interest && interest.trim()) {
      params.set('interest', interest.trim());
    }
    return request<PaginatedResponse<InterestGroup>>(`/api/users/by-interests?${params.toString()}`, {
      token,
    });
  },
  getUserPosts(token: string, userId: string, page: number, limit = 5) {
    return request<{ data: UserPostsPayload; meta: PaginationMeta }>(
      `/api/users/${userId}/posts?page=${page}&limit=${limit}`,
      { token }
    );
  },

  // Posts
  listAllPosts(token: string, page: number, limit = 5) {
    return request<PaginatedResponse<Post>>(`/api/posts?page=${page}&limit=${limit}`, { token });
  },
  createPost(token: string, input: { title: string; body: string }) {
    return request<SingleResponse<Post>>('/api/posts', {
      method: 'POST',
      token,
      body: input,
    });
  },
  deletePost(token: string, id: string) {
    return request<void>(`/api/posts/${id}`, { method: 'DELETE', token });
  },

  // Admin Users
  listUsers(token: string, page: number, limit = 5) {
    return request<PaginatedResponse<User>>(`/api/users?page=${page}&limit=${limit}`, { token });
  },
  createUser(
    token: string,
    input: { name: string; email: string; password: string; role: UserRole; interests: string[] }
  ) {
    return request<SingleResponse<User>>('/api/users', {
      method: 'POST',
      token,
      body: input,
    });
  },
  updateUser(
    token: string,
    id: string,
    input: { name?: string; email?: string; role?: UserRole; interests?: string[]; password?: string }
  ) {
    return request<SingleResponse<User>>(`/api/users/${id}`, {
      method: 'PATCH',
      token,
      body: input,
    });
  },
  deleteUser(token: string, id: string) {
    return request<void>(`/api/users/${id}`, { method: 'DELETE', token });
  },
};

export function parseInterestsInput(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
}
