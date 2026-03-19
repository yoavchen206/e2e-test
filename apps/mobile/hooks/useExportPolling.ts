import { useState, useEffect, useRef, useCallback } from 'react';
import { exportsApi } from '../lib/api-client';
import type { ExportJob, ExportFormat } from '@resumeapp/shared-types';
import { EXPORT_POLL_INTERVAL_MS, EXPORT_POLL_MAX_ATTEMPTS } from '../constants/api';

interface UseExportPollingResult {
  job: ExportJob | null;
  isPolling: boolean;
  startExport: (resumeId: string, format: ExportFormat) => Promise<void>;
  reset: () => void;
}

export function useExportPolling(): UseExportPollingResult {
  const [job, setJob] = useState<ExportJob | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const attemptsRef = useRef(0);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const startPolling = useCallback(
    (jobId: string) => {
      setIsPolling(true);
      attemptsRef.current = 0;

      pollRef.current = setInterval(async () => {
        attemptsRef.current++;

        try {
          const status = await exportsApi.getStatus(jobId);
          setJob(status);

          if (status.status === 'complete' || status.status === 'failed') {
            stopPolling();
          } else if (attemptsRef.current >= EXPORT_POLL_MAX_ATTEMPTS) {
            stopPolling();
            setJob((prev) =>
              prev ? { ...prev, status: 'failed', errorMessage: 'Export timed out. Please try again.' } : null,
            );
          }
        } catch {
          stopPolling();
          setJob((prev) =>
            prev ? { ...prev, status: 'failed', errorMessage: 'Failed to check export status.' } : null,
          );
        }
      }, EXPORT_POLL_INTERVAL_MS);
    },
    [stopPolling],
  );

  const startExport = useCallback(
    async (resumeId: string, format: ExportFormat) => {
      setJob(null);
      try {
        const exportJob = await exportsApi.create({ resumeId, format });
        setJob(exportJob);
        if (exportJob.status === 'pending' || exportJob.status === 'processing') {
          startPolling(exportJob.jobId);
        }
      } catch (err) {
        setJob({
          jobId: '',
          status: 'failed',
          format,
          errorMessage: err instanceof Error ? err.message : 'Export failed.',
        });
      }
    },
    [startPolling],
  );

  const reset = useCallback(() => {
    stopPolling();
    setJob(null);
    attemptsRef.current = 0;
  }, [stopPolling]);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  return { job, isPolling, startExport, reset };
}
