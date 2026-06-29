import * as MailComposer from 'expo-mail-composer';
import { CapturedPhoto, EmailConfig, SendResult } from '../types';

export const EmailService = {
  buildSubject(companyId: string): string {
    return `GES Captura para ${companyId}`;
  },

  buildFrom(config: EmailConfig): string {
    const senderEmail = config.senderEmail?.trim();
    const senderName = config.senderName?.trim();
    if (senderName && senderEmail) return `${senderName} <${senderEmail}>`;
    return senderName || senderEmail || '';
  },

  async send(
    photo: CapturedPhoto,
    config: EmailConfig,
    body: string
  ): Promise<SendResult> {
    try {
      const available = await MailComposer.isAvailableAsync();
      if (!available) {
        return {
          status: 'error',
          message: 'No hay cliente de correo disponible en este dispositivo',
          timestamp: Date.now(),
        };
      }

      const sender = EmailService.buildFrom(config);
      const messageBody = [
        sender ? `Remitente: ${sender}` : '',
        body.trim(),
      ].filter(Boolean).join('\n\n') || ' ';

      await MailComposer.composeAsync({
        recipients: [config.recipientEmail],
        subject: EmailService.buildSubject(config.companyId),
        body: messageBody,
        attachments: [photo.uri],
      });

      return {
        status: 'success',
        message: `Correo preparado para ${config.recipientEmail}`,
        timestamp: Date.now(),
      };
    } catch (err: any) {
      return {
        status: 'error',
        message: err?.message ?? 'Error preparando el correo',
        timestamp: Date.now(),
      };
    }
  },

  validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  },
};