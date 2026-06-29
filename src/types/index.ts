export interface CapturedPhoto {
  uri: string;
  width: number;
  height: number;
  timestamp: number;
  fileName: string;
}

export interface EmailConfig {
  recipientEmail: string;
  senderEmail: string;
  companyId: string;      // ej: "Induart" → asunto: "GES Captura para Induart"
  senderName: string;
}

export type SendStatus = 'idle' | 'confirming' | 'sending' | 'success' | 'error';

export interface SendResult {
  status: SendStatus;
  message: string;
  timestamp: number;
}

export interface HistoryEntry {
  id: string;
  photo: CapturedPhoto;
  emailConfig: EmailConfig;
  body: string;
  result: SendResult;
}

export interface AppState {
  emailConfig: EmailConfig;
  pendingPhoto: CapturedPhoto | null;
  sendStatus: SendStatus;
  lastResult: SendResult | null;
  history: HistoryEntry[];
}

export type RootStackParamList = {
  Camera: undefined;
  Confirm: { photo: CapturedPhoto };
  Settings: undefined;
  History: undefined;
};
