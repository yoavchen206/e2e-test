// ============================================================
// api.types.ts — API-specific response/request envelope types
// ============================================================

export interface SuccessEnvelope<T> {
  data: T;
  statusCode: number;
  timestamp: string;
}

export interface ErrorEnvelope {
  error: string;
  message: string;
  statusCode: number;
  timestamp: string;
  path: string;
  details?: Record<string, unknown>;
}

// ---- Standard Error Codes ----
export type ApiErrorCode =
  | 'VALIDATION_ERROR'      // 400
  | 'UNAUTHORIZED'          // 401
  | 'FORBIDDEN'             // 403
  | 'NOT_FOUND'             // 404
  | 'VERSION_CONFLICT'      // 409
  | 'DELETED'               // 410
  | 'UNPROCESSABLE'         // 422
  | 'RATE_LIMIT_EXCEEDED'   // 429
  | 'INTERNAL_ERROR'        // 500
  | 'AI_UNAVAILABLE';       // 503

export interface RateLimitErrorDetails {
  retryAfterSeconds: number;
}

export interface VersionConflictErrorDetails {
  serverVersion: number;
}

export interface ValidationErrorDetails {
  fields: Record<string, string[]>;
}

// ---- Auth Endpoint Shapes ----

export interface ProfileSyncRequest {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
}

export interface ProfileSyncResponse {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  tier: 'free' | 'pro';
  exportCount: number;
  aiOptOut: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MeResponse {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  tier: 'free' | 'pro';
  exportCount: number;
  aiOptOut: boolean;
  createdAt: string;
}

export interface AccountDeletionResponse {
  message: string;
  scheduledAt: string;
  purgeAt: string;
}

// ---- Profile Endpoint Shapes ----

export interface UpdateProfileRequest {
  displayName?: string;
  avatarUrl?: string;
  aiOptOut?: boolean;
}

export interface ProfileResponse {
  id: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  tier: 'free' | 'pro';
  exportCount: number;
  aiOptOut: boolean;
  createdAt: string;
  resumeCount: number;
  bookmarkCount: number;
}

// ---- Export Endpoint Shapes ----

export interface CreateExportResponse {
  jobId: string;
  status: 'pending';
  estimatedSeconds: number;
}

export interface ExportStatusResponse {
  jobId: string;
  status: 'pending' | 'processing' | 'complete' | 'failed';
  format: 'pdf' | 'png';
  fileUrl?: string;
  fileName?: string;
  expiresAt?: string;
  errorMessage?: string;
  completedAt?: string;
  createdAt: string;
}

export interface ExportHistoryResponse {
  items: ExportStatusResponse[];
}

// ---- Inspiration Endpoint Shapes ----

export interface InspirationListQuery {
  category?: string;
  page?: number;
  limit?: number;
}

export interface SavedInspirationQuery {
  page?: number;
  limit?: number;
}

// ---- AI Endpoint Shapes ----

export interface AIChatStreamEvent {
  token?: string;
  done?: boolean;
}

export interface AIFeedbackResponse {
  id: string;
  recorded: boolean;
}
