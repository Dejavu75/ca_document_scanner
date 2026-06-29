import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, CameraType, FlashMode } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { CameraService } from '../services/cameraService';
import { useAppStore } from '../store/appStore';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Camera'>;

const FLASH_CYCLE: FlashMode[] = ['auto', 'on', 'off'];
const FLASH_LABEL: Record<string, string> = { auto: '⚡ Auto', on: '⚡ On', off: '⚡ Off' };

export function CameraScreen() {
  const navigation = useNavigation<Nav>();
  const cameraRef = useRef<CameraView>(null);
  const emailConfig = useAppStore((s) => s.emailConfig);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [flash, setFlash] = useState<FlashMode>('auto');
  const [facing] = useState<CameraType>('back');

  useEffect(() => {
    CameraService.requestPermissions().then(setHasPermission);
  }, []);

  useEffect(() => {
    if (hasPermission && !emailConfig.recipientEmail) {
      Alert.alert(
        'Sin email destino',
        'Configurá a dónde enviar las fotos antes de continuar.',
        [
          { text: 'Configurar', onPress: () => navigation.navigate('Settings') },
          { text: 'Después', style: 'cancel' },
        ]
      );
    }
  }, [hasPermission]);

  function cycleFlash() {
    setFlash((prev) => {
      const next = FLASH_CYCLE[(FLASH_CYCLE.indexOf(prev) + 1) % FLASH_CYCLE.length];
      return next;
    });
  }

  async function handleCapture() {
    if (capturing || !cameraRef.current) return;
    setCapturing(true);
    try {
      const raw = await CameraService.takePhotoWithSound(cameraRef);
      const photo = CameraService.buildPhoto(raw);
      navigation.navigate('Confirm', { photo });
    } catch {
      Alert.alert('Error', 'No se pudo capturar la foto. Intentá de nuevo.');
    } finally {
      setCapturing(false);
    }
  }

  if (hasPermission === null) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.permissionText}>
          Se necesita permiso de cámara.{'\n'}Habilitalo en Configuración del dispositivo.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing={facing}
        flash={flash}
      />

      <SafeAreaView style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {/* Barra superior */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={cycleFlash} style={styles.controlBtn}>
            <Text style={styles.controlBtnText}>{FLASH_LABEL[flash]}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            style={styles.controlBtn}
          >
            <Text style={styles.controlBtnText}>⚙ Config</Text>
          </TouchableOpacity>
        </View>

        {/* Indicador email destino */}
        {emailConfig.recipientEmail ? (
          <View style={styles.emailBadge}>
            <Text style={styles.emailBadgeText} numberOfLines={1}>
              → {emailConfig.recipientEmail}
            </Text>
          </View>
        ) : (
          <View style={[styles.emailBadge, styles.emailBadgeWarn]}>
            <Text style={styles.emailBadgeTextWarn}>Sin email configurado</Text>
          </View>
        )}

        {/* Botón disparador */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            onPress={() => navigation.navigate('History')}
            style={styles.sideBtn}
          >
            <Text style={styles.sideBtnText}>📋</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.captureBtn, capturing && styles.captureBtnActive]}
            onPress={handleCapture}
            disabled={capturing}
            activeOpacity={0.8}
          >
            {capturing ? (
              <ActivityIndicator color="#000" />
            ) : (
              <View style={styles.captureInner} />
            )}
          </TouchableOpacity>

          <View style={styles.sideBtn} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    padding: 32,
  },
  permissionText: { color: '#CBD5E1', textAlign: 'center', fontSize: 15, lineHeight: 24 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  controlBtn: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  controlBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  emailBadge: {
    alignSelf: 'center',
    marginTop: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 5,
    maxWidth: '80%',
  },
  emailBadgeWarn: { backgroundColor: 'rgba(239,68,68,0.7)' },
  emailBadgeText: { color: '#4ADE80', fontSize: 12 },
  emailBadgeTextWarn: { color: '#fff', fontSize: 12 },
  bottomBar: {
    position: 'absolute',
    bottom: 36,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 32,
  },
  sideBtn: { width: 48, alignItems: 'center' },
  sideBtnText: { fontSize: 28 },
  captureBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  captureBtnActive: { backgroundColor: 'rgba(255,255,255,0.4)' },
  captureInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#fff' },
});
