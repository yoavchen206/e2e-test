import { create } from 'zustand';
import type { SectionKey } from '@resumeapp/shared-types';

export type MessageRole = 'user' | 'assistant';
export type MessageStatus = 'sending' | 'streaming' | 'done' | 'error';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  rating?: 1 | -1;
  responseId?: string;
  timestamp: Date;
}

interface AIChatState {
  sessions: Record<string, ChatMessage[]>; // keyed by resumeId
  activeSessionId: string | null;
  activeSectionContext: SectionKey | null;
  isStreaming: boolean;
  rateLimitRemaining: number | null;
  rateLimitError: boolean;

  // Actions
  setActiveSession: (resumeId: string) => void;
  setSectionContext: (key: SectionKey | null) => void;
  addUserMessage: (resumeId: string, content: string) => string; // returns messageId
  addAssistantMessage: (resumeId: string) => string; // returns messageId
  appendToken: (resumeId: string, messageId: string, token: string) => void;
  finalizeMessage: (resumeId: string, messageId: string, responseId?: string) => void;
  setMessageError: (resumeId: string, messageId: string) => void;
  rateMessage: (resumeId: string, messageId: string, rating: 1 | -1) => void;
  clearSession: (resumeId: string) => void;
  setStreaming: (value: boolean) => void;
  setRateLimitError: (value: boolean) => void;
}

let msgCounter = 0;
const newId = () => `msg-${Date.now()}-${++msgCounter}`;

export const useAIChatStore = create<AIChatState>((set, get) => ({
  sessions: {},
  activeSessionId: null,
  activeSectionContext: null,
  isStreaming: false,
  rateLimitRemaining: null,
  rateLimitError: false,

  setActiveSession: (resumeId) => {
    set({ activeSessionId: resumeId });
    // Ensure session exists
    const { sessions } = get();
    if (!sessions[resumeId]) {
      set({ sessions: { ...sessions, [resumeId]: [] } });
    }
  },

  setSectionContext: (key) => set({ activeSectionContext: key }),

  addUserMessage: (resumeId, content) => {
    const id = newId();
    const message: ChatMessage = {
      id,
      role: 'user',
      content,
      status: 'done',
      timestamp: new Date(),
    };
    const { sessions } = get();
    const existing = sessions[resumeId] ?? [];
    set({ sessions: { ...sessions, [resumeId]: [...existing, message] } });
    return id;
  },

  addAssistantMessage: (resumeId) => {
    const id = newId();
    const message: ChatMessage = {
      id,
      role: 'assistant',
      content: '',
      status: 'streaming',
      timestamp: new Date(),
    };
    const { sessions } = get();
    const existing = sessions[resumeId] ?? [];
    set({ sessions: { ...sessions, [resumeId]: [...existing, message] } });
    return id;
  },

  appendToken: (resumeId, messageId, token) => {
    const { sessions } = get();
    const msgs = sessions[resumeId] ?? [];
    const updated = msgs.map((m) =>
      m.id === messageId ? { ...m, content: m.content + token } : m,
    );
    set({ sessions: { ...sessions, [resumeId]: updated } });
  },

  finalizeMessage: (resumeId, messageId, responseId) => {
    const { sessions } = get();
    const msgs = sessions[resumeId] ?? [];
    const updated = msgs.map((m) =>
      m.id === messageId ? { ...m, status: 'done' as MessageStatus, responseId } : m,
    );
    set({ sessions: { ...sessions, [resumeId]: updated }, isStreaming: false });
  },

  setMessageError: (resumeId, messageId) => {
    const { sessions } = get();
    const msgs = sessions[resumeId] ?? [];
    const updated = msgs.map((m) =>
      m.id === messageId ? { ...m, status: 'error' as MessageStatus } : m,
    );
    set({ sessions: { ...sessions, [resumeId]: updated }, isStreaming: false });
  },

  rateMessage: (resumeId, messageId, rating) => {
    const { sessions } = get();
    const msgs = sessions[resumeId] ?? [];
    const updated = msgs.map((m) =>
      m.id === messageId ? { ...m, rating } : m,
    );
    set({ sessions: { ...sessions, [resumeId]: updated } });
  },

  clearSession: (resumeId) => {
    const { sessions } = get();
    set({ sessions: { ...sessions, [resumeId]: [] } });
  },

  setStreaming: (value) => set({ isStreaming: value }),

  setRateLimitError: (value) => set({ rateLimitError: value }),
}));
