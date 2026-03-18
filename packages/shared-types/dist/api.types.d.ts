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
export type ApiErrorCode = 'VALIDATION_ERROR' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'VERSION_CONFLICT' | 'DELETED' | 'UNPROCESSABLE' | 'RATE_LIMIT_EXCEEDED' | 'INTERNAL_ERROR' | 'AI_UNAVAILABLE';
export interface RateLimitErrorDetails {
    retryAfterSeconds: number;
}
export interface VersionConflictErrorDetails {
    serverVersion: number;
}
export interface ValidationErrorDetails {
    fields: Record<string, string[]>;
}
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
export interface InspirationListQuery {
    category?: string;
    page?: number;
    limit?: number;
}
export interface SavedInspirationQuery {
    page?: number;
    limit?: number;
}
export interface AIChatStreamEvent {
    token?: string;
    done?: boolean;
}
export interface AIFeedbackResponse {
    id: string;
    recorded: boolean;
}
//# sourceMappingURL=api.types.d.ts.map