import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { EmailConfig } from '../types';
import { useAppStore } from '../store/appStore';
import { EmailService } from '../services/emailService';

export function SettingsScreen() {
  const navigation = useNavigation();
  const savedConfig = useAppStore((s) => s.emailConfig);
  const setEmailConfig = useAppStore((s) => s.setEmailConfig);

  const [form, setForm] = useState<EmailConfig>({
    ...savedConfig,
    senderEmail: savedConfig.senderEmail || 'onboarding@resend.dev',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof EmailConfig, string>>>({});

  function patch<K extends keyof EmailConfig>(key: K, value: EmailConfig[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): boolean {
    const next: typeof errors = {};
    if (!form.companyId.trim()) {
      next.companyId = 'Ingresá el ID de empresa';
    }
    if (!EmailService.validateEmail(form.recipientEmail)) {
      next.recipientEmail = 'Dirección de email inválida';
    }
    if (!EmailService.validateEmail(form.senderEmail)) {
      next.senderEmail = 'Dirección de email inválida';
    }
    if (!form.senderName.trim()) {
      next.senderName = 'Ingresá tu nombre';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    setEmailConfig(form);
    Alert.alert('Guardado ✓', 'Configuración guardada correctamente.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  }

  const subjectPreview = form.companyId.trim()
    ? `GES Captura para ${form.companyId.trim()}`
    : '';

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <SectionLabel text="EMPRESA" />

          <Field
            label="ID de empresa"
            value={form.companyId}
            onChangeText={(v) => patch('companyId', v)}
            placeholder="ej: Induart"
            error={errors.companyId}
          />

          {subjectPreview ? (
            <View style={styles.previewBox}>
              <Text style={styles.previewLabel}>Vista previa del asunto:</Text>
              <Text style={styles.previewText}>{subjectPreview}</Text>
            </View>
          ) : null}

          <SectionLabel text="DESTINO" />

          <Field
            label="Email remitente"
            value={form.senderEmail}
            onChangeText={(v) => patch('senderEmail', v)}
            placeholder="remitente@ejemplo.com"
            error={errors.senderEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Field
            label="Email destinatario"
            value={form.recipientEmail}
            onChangeText={(v) => patch('recipientEmail', v)}
            placeholder="destino@ejemplo.com"
            error={errors.recipientEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Field
            label="Tu nombre"
            value={form.senderName}
            onChangeText={(v) => patch('senderName', v)}
            placeholder="Juan Pérez"
            error={errors.senderName}
          />

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
            <Text style={styles.saveBtnText}>Guardar</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SectionLabel({ text }: { text: string }) {
  return <Text style={s.section}>{text}</Text>;
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  error?: string;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
}

function Field({
  label, value, onChangeText, placeholder, error,
  keyboardType = 'default', autoCapitalize = 'sentences',
}: FieldProps) {
  return (
    <View style={s.fieldWrapper}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        style={[s.input, error ? s.inputError : null]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#475569"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0F172A' },
  container: { padding: 20, gap: 2, paddingBottom: 40 },
  previewBox: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  previewLabel: { color: '#475569', fontSize: 11, marginBottom: 4 },
  previewText: { color: '#60A5FA', fontSize: 13, fontWeight: '600' },
  saveBtn: {
    marginTop: 24,
    backgroundColor: '#2563EB',
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

const s = StyleSheet.create({
  section: {
    color: '#475569',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 20,
    marginBottom: 6,
  },
  fieldWrapper: { marginBottom: 10 },
  label: { color: '#94A3B8', fontSize: 13, marginBottom: 5 },
  input: {
    backgroundColor: '#1E293B',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    color: '#F1F5F9',
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  inputError: { borderColor: '#EF4444' },
  error: { color: '#F87171', fontSize: 12, marginTop: 4 },
});
