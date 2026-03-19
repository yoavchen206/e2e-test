import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../constants/api';
import { supabase } from './supabase';
import type {
  Resume,
  ResumeListItem,
  AutosaveResumeRequest,
  AutosaveResumeResponse,
  CreateResumeRequest,
  AIChatRequest,
  AIFeedbackRequest,
  CreateExportRequest,
  ExportJob,
  InspirationItem,
  Template,
  PaginatedResponse,
  User,
  UpdateProfileRequest,
  ResumeSnapshot,
} from '@resumeapp/shared-types';

// ─────────────────────────────────────────────
// Core fetch wrapper
// ─────────────────────────────────────────────

async function getAccessToken(): Promise<string> {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session?.access_token) {
    throw new Error('UNAUTHORIZED');
  }
  return session.access_token;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  skipAuth?: boolean;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...opts.headers,
  };

  if (!opts.skipAuth) {
    const token = await getAccessToken();
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: opts.signal ?? controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      const err = new ApiError(
        errorBody.error ?? 'UNKNOWN_ERROR',
        errorBody.message ?? 'An unexpected error occurred.',
        response.status,
        errorBody.details,
      );
      throw err;
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  } finally {
    clearTimeout(timeout);
  }
}

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ─────────────────────────────────────────────
// Auth endpoints
// ─────────────────────────────────────────────

export const authApi = {
  syncProfile: (data: { id: string; email: string; displayName?: string; avatarUrl?: string }) =>
    request<User>('/auth/profile-sync', { method: 'POST', body: data }),

  getMe: () => request<User>('/auth/me'),

  deleteAccount: () => request<void>('/auth/account', { method: 'DELETE' }),
};

// ─────────────────────────────────────────────
// Resume endpoints
// ─────────────────────────────────────────────

export const resumesApi = {
  list: (page = 1, limit = 20) =>
    request<PaginatedResponse<ResumeListItem>>(`/resumes?page=${page}&limit=${limit}`),

  get: (id: string) => request<Resume>(`/resumes/${id}`),

  create: (data: CreateResumeRequest) =>
    request<Resume>('/resumes', { method: 'POST', body: data }),

  update: (id: string, data: { name?: string; templateId?: string; sectionOrder?: string[] }) =>
    request<Resume>(`/resumes/${id}`, { method: 'PATCH', body: data }),

  autosave: (id: string, data: AutosaveResumeRequest) =>
    request<AutosaveResumeResponse>(`/resumes/${id}/autosave`, {
      method: 'PATCH',
      body: data,
    }),

  delete: (id: string) => request<void>(`/resumes/${id}`, { method: 'DELETE' }),

  duplicate: (id: string) =>
    request<Resume>(`/resumes/${id}/duplicate`, { method: 'POST' }),

  restore: (id: string) =>
    request<Resume>(`/resumes/${id}/restore`, { method: 'POST' }),

  listSnapshots: (id: string) =>
    request<ResumeSnapshot[]>(`/resumes/${id}/snapshots`),

  restoreSnapshot: (resumeId: string, snapshotId: string) =>
    request<Resume>(`/resumes/${resumeId}/snapshots/restore/${snapshotId}`, {
      method: 'POST',
    }),
};

// ─────────────────────────────────────────────
// AI endpoints
// ─────────────────────────────────────────────

export const aiApi = {
  /** Returns an EventSource-compatible stream URL with auth header via fetch */
  chat: async (
    data: AIChatRequest,
    onToken: (token: string) => void,
    onDone: () => void,
    onError: (err: Error) => void,
    signal?: AbortSignal,
  ): Promise<void> => {
    const token = await getAccessToken();

    try {
      const response = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        body: JSON.stringify(data),
        signal,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new ApiError(
          err.error ?? 'AI_ERROR',
          err.message ?? 'AI request failed.',
          response.status,
        );
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const raw = line.slice(6).trim();
            if (raw === '[DONE]') {
              onDone();
              return;
            }
            try {
              const parsed = JSON.parse(raw) as { token?: string };
              if (parsed.token) onToken(parsed.token);
            } catch {
              // ignore non-JSON lines
            }
          }
        }
      }

      onDone();
    } catch (err) {
      onError(err instanceof Error ? err : new Error(String(err)));
    }
  },

  feedback: (data: AIFeedbackRequest) =>
    request<void>('/ai/feedback', { method: 'POST', body: data }),
};

// ─────────────────────────────────────────────
// Export endpoints
// ─────────────────────────────────────────────

export const exportsApi = {
  create: (data: CreateExportRequest) =>
    request<ExportJob>('/exports', { method: 'POST', body: data }),

  getStatus: (jobId: string) => request<ExportJob>(`/exports/${jobId}`),

  history: () => request<ExportJob[]>('/exports/history'),
};

// ─────────────────────────────────────────────
// Inspiration endpoints
// ─────────────────────────────────────────────

export const inspirationApi = {
  list: (params: { category?: string; page?: number; limit?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.category) qs.set('category', params.category);
    qs.set('page', String(params.page ?? 1));
    qs.set('limit', String(params.limit ?? 20));
    return request<PaginatedResponse<InspirationItem>>(`/inspiration?${qs.toString()}`);
  },

  get: (id: string) => request<InspirationItem>(`/inspiration/${id}`),

  save: (id: string) =>
    request<void>(`/inspiration/${id}/save`, { method: 'POST' }),

  unsave: (id: string) =>
    request<void>(`/inspiration/${id}/save`, { method: 'DELETE' }),

  saved: () => request<InspirationItem[]>('/inspiration/saved'),
};

// ─────────────────────────────────────────────
// Template endpoints
// ─────────────────────────────────────────────

export const templatesApi = {
  list: () => request<Template[]>('/templates'),
  get: (id: string) => request<Template>(`/templates/${id}`),
};

// ─────────────────────────────────────────────
// Profile endpoints
// ─────────────────────────────────────────────

export const profileApi = {
  get: () => request<User>('/profile'),

  update: (data: UpdateProfileRequest) =>
    request<User>('/profile', { method: 'PATCH', body: data }),
};
