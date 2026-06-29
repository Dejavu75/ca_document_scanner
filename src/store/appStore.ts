import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, CapturedPhoto, EmailConfig, HistoryEntry, SendResult, SendStatus } from '../types';

const DEFAULT_CONFIG: EmailConfig = {
  recipientEmail: '',
  senderEmail: 'onboarding@resend.dev',
  companyId: '',
  senderName: '',
};

interface AppStore extends AppState {
  setEmailConfig: (config: EmailConfig) => void;
  setPendingPhoto: (photo: CapturedPhoto | null) => void;
  setSendStatus: (status: SendStatus) => void;
  addHistory: (entry: Omit<HistoryEntry, 'id'>) => void;
  clearHistory: () => void;
}

let _idCounter = 0;
function genId(): string {
  return `${Date.now()}-${++_idCounter}`;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      emailConfig: DEFAULT_CONFIG,
      pendingPhoto: null,
      sendStatus: 'idle',
      lastResult: null,
      history: [],

      setEmailConfig: (emailConfig) => set({ emailConfig }),
      setPendingPhoto: (pendingPhoto) => set({ pendingPhoto }),
      setSendStatus: (sendStatus) => set({ sendStatus }),

      addHistory: (entry) =>
        set((state) => ({
          history: [...state.history, { ...entry, id: genId() }],
          lastResult: entry.result,
          sendStatus: entry.result.status,
          pendingPhoto: null,
        })),

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'ges-capture-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        emailConfig: state.emailConfig,
        history: state.history,
      }),
    }
  )
);
