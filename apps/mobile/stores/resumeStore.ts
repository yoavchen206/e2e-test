import { create } from 'zustand';
import type { Resume, ResumeSections, SectionKey } from '@resumeapp/shared-types';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'resume-drafts' });

const DRAFT_KEY = (resumeId: string) => `draft:${resumeId}`;
const PENDING_KEY = (resumeId: string) => `pending:${resumeId}`;

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'pending-offline';

interface ResumeStore {
  activeResume: Resume | null;
  saveStatus: SaveStatus;
  currentVersion: number;
  pendingChanges: Partial<ResumeSections> | null;
  lastSavedAt: Date | null;

  // Actions
  setActiveResume: (resume: Resume) => void;
  clearActiveResume: () => void;
  updateSection: <K extends SectionKey>(key: K, content: ResumeSections[K]) => void;
  setSaveStatus: (status: SaveStatus) => void;
  setVersion: (version: number) => void;
  setLastSavedAt: (date: Date) => void;
  mergePendingChanges: (saved: Partial<ResumeSections>) => void;
  getPendingOfflineChanges: (resumeId: string) => Partial<ResumeSections> | null;
  queueOfflineChange: (resumeId: string, sections: Partial<ResumeSections>) => void;
  clearOfflineQueue: (resumeId: string) => void;
  loadDraftFromStorage: (resumeId: string) => Partial<ResumeSections> | null;
  saveDraftToStorage: (resumeId: string, sections: Partial<ResumeSections>) => void;
}

export const useResumeStore = create<ResumeStore>((set, get) => ({
  activeResume: null,
  saveStatus: 'idle',
  currentVersion: 1,
  pendingChanges: null,
  lastSavedAt: null,

  setActiveResume: (resume) => {
    set({
      activeResume: resume,
      currentVersion: 1,
      saveStatus: 'idle',
      pendingChanges: null,
    });
  },

  clearActiveResume: () => {
    set({
      activeResume: null,
      saveStatus: 'idle',
      pendingChanges: null,
      lastSavedAt: null,
    });
  },

  updateSection: (key, content) => {
    const { activeResume } = get();
    if (!activeResume) return;

    const updated: Resume = {
      ...activeResume,
      sections: {
        ...activeResume.sections,
        [key]: content,
      },
    };

    const pending = get().pendingChanges ?? {};
    const newPending = { ...pending, [key]: content };

    // Persist draft to MMKV for offline resilience
    get().saveDraftToStorage(activeResume.id, newPending);

    set({
      activeResume: updated,
      pendingChanges: newPending,
      saveStatus: 'saving',
    });
  },

  setSaveStatus: (status) => set({ saveStatus: status }),

  setVersion: (version) => set({ currentVersion: version }),

  setLastSavedAt: (date) => set({ lastSavedAt: date }),

  mergePendingChanges: (saved) => {
    const pending = get().pendingChanges ?? {};
    // Remove keys that were just saved
    const remaining = { ...pending };
    for (const key of Object.keys(saved) as SectionKey[]) {
      delete remaining[key];
    }
    set({ pendingChanges: Object.keys(remaining).length > 0 ? remaining : null });
  },

  getPendingOfflineChanges: (resumeId) => {
    try {
      const raw = storage.getString(PENDING_KEY(resumeId));
      return raw ? (JSON.parse(raw) as Partial<ResumeSections>) : null;
    } catch {
      return null;
    }
  },

  queueOfflineChange: (resumeId, sections) => {
    try {
      const existing = get().getPendingOfflineChanges(resumeId) ?? {};
      const merged = { ...existing, ...sections };
      storage.set(PENDING_KEY(resumeId), JSON.stringify(merged));
    } catch {
      // silent
    }
  },

  clearOfflineQueue: (resumeId) => {
    storage.delete(PENDING_KEY(resumeId));
  },

  loadDraftFromStorage: (resumeId) => {
    try {
      const raw = storage.getString(DRAFT_KEY(resumeId));
      return raw ? (JSON.parse(raw) as Partial<ResumeSections>) : null;
    } catch {
      return null;
    }
  },

  saveDraftToStorage: (resumeId, sections) => {
    try {
      storage.set(DRAFT_KEY(resumeId), JSON.stringify(sections));
    } catch {
      // silent
    }
  },
}));
