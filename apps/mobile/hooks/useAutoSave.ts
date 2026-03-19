import { useEffect, useRef, useCallback } from 'react';
import { resumesApi } from '../lib/api-client';
import { useResumeStore } from '../stores/resumeStore';
import { AUTOSAVE_DEBOUNCE_MS } from '../constants/api';
import type { ResumeSections } from '@resumeapp/shared-types';

interface UseAutoSaveOptions {
  resumeId: string;
  enabled?: boolean;
}

export function useAutoSave({ resumeId, enabled = true }: UseAutoSaveOptions) {
  const { pendingChanges, currentVersion, setSaveStatus, setVersion, setLastSavedAt, mergePendingChanges } =
    useResumeStore();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightRef = useRef(false);

  const flush = useCallback(
    async (changes: Partial<ResumeSections>, version: number) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setSaveStatus('saving');

      try {
        const result = await resumesApi.autosave(resumeId, {
          sections: changes,
          version,
        });
        setVersion(result.version);
        setLastSavedAt(new Date(result.savedAt));
        mergePendingChanges(changes);
        setSaveStatus('saved');

        // Reset "saved" indicator after 3s
        setTimeout(() => setSaveStatus('idle'), 3_000);
      } catch (err: unknown) {
        if ((err as { code?: string }).code === 'VERSION_CONFLICT') {
          setSaveStatus('error');
        } else {
          // Offline or network error — keep 'saving' state visually
          setSaveStatus('pending-offline');
        }
      } finally {
        inFlightRef.current = false;
      }
    },
    [resumeId, setSaveStatus, setVersion, setLastSavedAt, mergePendingChanges],
  );

  useEffect(() => {
    if (!enabled || !pendingChanges || Object.keys(pendingChanges).length === 0) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      flush(pendingChanges, currentVersion);
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [pendingChanges, currentVersion, flush, enabled]);

  // Force flush immediately (used when user navigates away)
  const forceFlush = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (pendingChanges && Object.keys(pendingChanges).length > 0) {
      flush(pendingChanges, currentVersion);
    }
  }, [pendingChanges, currentVersion, flush]);

  return { forceFlush };
}
