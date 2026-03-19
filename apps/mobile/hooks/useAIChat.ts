import { useCallback, useRef } from 'react';
import { useAIChatStore } from '../stores/aiChatStore';
import { useResumeStore } from '../stores/resumeStore';
import { aiApi } from '../lib/api-client';
import type { SectionKey } from '@resumeapp/shared-types';

export function useAIChat(resumeId: string) {
  const {
    sessions,
    isStreaming,
    rateLimitError,
    setActiveSession,
    setSectionContext,
    addUserMessage,
    addAssistantMessage,
    appendToken,
    finalizeMessage,
    setMessageError,
    rateMessage,
    setStreaming,
    setRateLimitError,
  } = useAIChatStore();

  const { activeResume } = useResumeStore();
  const abortRef = useRef<AbortController | null>(null);

  const messages = sessions[resumeId] ?? [];

  const sendMessage = useCallback(
    async (prompt: string, sectionContext: SectionKey) => {
      if (isStreaming) return;

      setActiveSession(resumeId);
      setSectionContext(sectionContext);
      setStreaming(true);
      setRateLimitError(false);

      addUserMessage(resumeId, prompt);
      const assistantMsgId = addAssistantMessage(resumeId);

      abortRef.current = new AbortController();

      const sessionId = `session-${resumeId}-${Date.now()}`;

      await aiApi.chat(
        {
          prompt,
          sectionContext,
          resumeContext: activeResume?.sections ?? {},
          sessionId,
        },
        (token) => appendToken(resumeId, assistantMsgId, token),
        () => finalizeMessage(resumeId, assistantMsgId, sessionId),
        (err) => {
          if ((err as { code?: string }).code === 'RATE_LIMIT_EXCEEDED') {
            setRateLimitError(true);
          }
          setMessageError(resumeId, assistantMsgId);
        },
        abortRef.current.signal,
      );
    },
    [
      resumeId,
      isStreaming,
      activeResume,
      setActiveSession,
      setSectionContext,
      setStreaming,
      setRateLimitError,
      addUserMessage,
      addAssistantMessage,
      appendToken,
      finalizeMessage,
      setMessageError,
    ],
  );

  const cancelStream = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
  }, [setStreaming]);

  const submitRating = useCallback(
    async (messageId: string, responseId: string, rating: 1 | -1) => {
      rateMessage(resumeId, messageId, rating);
      await aiApi.feedback({
        responseId,
        sessionId: `session-${resumeId}`,
        rating,
        resumeId,
      });
    },
    [resumeId, rateMessage],
  );

  return {
    messages,
    isStreaming,
    rateLimitError,
    sendMessage,
    cancelStream,
    submitRating,
  };
}
