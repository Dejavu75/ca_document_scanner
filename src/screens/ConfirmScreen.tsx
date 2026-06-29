import React, { useState } from 'react';
import {
  View,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useAppStore } from '../store/appStore';
import { EmailService } from '../services/emailService';
import { CameraService } from '../services/cameraService';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Confirm'>;
type Route = RouteProp<RootStackParamList, 'Confirm'>;

export function ConfirmScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { photo } = route.params;

  const emailConfig = useAppStore((s) => s.emailConfig);
  const setSendStatus = useAppStore((s) => s.setSendStatus);
  const addHistory = useAppStore((s) => s.addHistory);

  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  const subject = EmailService.buildSubject(emailConfig.companyId || '(sin empresa)');

  async function handleSend() {
    if (!emailConfig.recipientEmail) {
      Alert.alert('Sin destino', 'Configurá un email destino primero.', [
        { text: 'Ir a configuración', onPress: () => navigation.navigate('Settings') },
        { text: 'Cancelar', style: 'cancel' },
      ]);
      return;
    }

    setSending(true);
    setSendStatus('sending');

    const result = await EmailService.send(photo, emailConfig, body);
    addHistory({ photo, emailConfig, body, result });
    setSending(false);

    if (result.status === 'success') {
      await CameraService.deletePhoto(photo.uri);
      navigation.reset({ index: 0, routes: [{ name: 'Camera' }] });
    } else {
      Alert.alert('No se pudo enviar', result.message, [
        { text: 'Reintentar', onPress: handleSend },
        {
          text: 'Descartar foto',
          style: 'destructive',
          onPress: () => {
            CameraService.deletePhoto(photo.uri);
            navigation.reset({ index: 0, routes: [{ name: 'Camera' }] });
          },
        },
        { text: 'Volver', style: 'cancel' },
      ]);
    }
  }

  function handleDiscard() {
    Alert.alert('Descartar foto', '¿Seguro que querés descartar esta foto?', [
      {
        text: 'Sí, descartar',
        style: 'destructive',
        onPress: () => {
          CameraService.deletePhoto(photo.uri);
          navigation.goBack();
        },
      },
      { text: 'No', style: 'cancel' },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

          {/* Preview de la foto */}
          <Image source={{ uri: photo.uri }} style={styles.preview} resizeMode="cover" />

          {/* Encabezado del email (solo lectura) */}
          <View style={styles.header}>
            <InfoRow label="De" value={EmailService.buildFrom(emailConfig)} />
            <InfoRow label="Para" value={emailConfig.recipientEmail || '(sin configurar)'} />
            <InfoRow label="Asunto" value={subject} />
          </View>

          {/* Cuerpo editable */}
          <Text style={styles.bodyLabel}>Mensaje</Text>
          <TextInput
            style={styles.bodyInput}
            value={body}
            onChangeText={setBody}
            placeholder="Escribí el mensaje del email..."
            placeholderTextColor="#475569"
            multiline
            textAlignVertical="top"
            editable={!sending}
          />

          {/* Acciones */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.btnSend, sending && styles.btnDisabled]}
              onPress={handleSend}
              disabled={sending}
              activeOpacity={0.85}
            >
              {sending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.btnSendText}>Enviar ✉</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btn, styles.btnDiscard, sending && styles.btnDisabled]}
              onPress={handleDiscard}
              disabled={sending}
              activeOpacity={0.85}
            >
              <Text style={styles.btnDiscardText}>Descartar</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={row.container}>
      <Text style={row.label}>{label}</Text>
      <Text style={row.value} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0F172A' },
  container: { padding: 20, gap: 12, paddingBottom: 40 },
  preview: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 14,
    backgroundColor: '#1E293B',
  },
  header: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  bodyLabel: { color: '#94A3B8', fontSize: 13, marginBottom: -4 },
  bodyInput: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    color: '#F1F5F9',
    padding: 14,
    fontSize: 15,
    minHeight: 120,
  },
  actions: { gap: 10 },
  btn: { height: 52, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  btnSend: { backgroundColor: '#2563EB' },
  btnDiscard: { borderWidth: 1, borderColor: '#475569' },
  btnDisabled: { opacity: 0.5 },
  btnSendText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  btnDiscardText: { color: '#94A3B8', fontSize: 15 },
});

const row = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  label: { color: '#64748B', fontSize: 13, flexShrink: 0 },
  value: { color: '#E2E8F0', fontSize: 13, flex: 1, textAlign: 'right' },
});
