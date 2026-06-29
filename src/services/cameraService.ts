import * as ExpoCamera from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';
import { createAudioPlayer, AudioPlayer } from 'expo-audio';
import { CapturedPhoto } from '../types';

// Sonido de click suave pre-cargado (se inicializa una sola vez)
let _shutterPlayer: AudioPlayer | null = null;

function getShutterPlayer(): AudioPlayer {
  if (_shutterPlayer) return _shutterPlayer;
  _shutterPlayer = createAudioPlayer(require('../../assets/shutter.wav'));
  _shutterPlayer.volume = 0.25;
  return _shutterPlayer;
}

export const CameraService = {
  async requestPermissions(): Promise<boolean> {
    const { status } = await ExpoCamera.Camera.requestCameraPermissionsAsync();
    return status === 'granted';
  },

  async checkPermissions(): Promise<boolean> {
    const { status } = await ExpoCamera.Camera.getCameraPermissionsAsync();
    return status === 'granted';
  },

  buildPhoto(raw: ExpoCamera.CameraCapturedPicture): CapturedPhoto {
    const timestamp = Date.now();
    return {
      uri: raw.uri,
      width: raw.width,
      height: raw.height,
      timestamp,
      fileName: `foto_${timestamp}.jpg`,
    };
  },

  async takePhotoWithSound(cameraRef: React.RefObject<ExpoCamera.CameraView | null>): Promise<ExpoCamera.CameraCapturedPicture> {
    if (!cameraRef.current) throw new Error('Cámara no inicializada');

    // Disparar sonido suave y captura en paralelo
    const [raw] = await Promise.all([
      cameraRef.current.takePictureAsync({ quality: 0.8, shutterSound: false }),
      Promise.resolve().then(() => { try { getShutterPlayer().play(); } catch {} }),
    ]);

    if (!raw) throw new Error('No se obtuvo imagen');
    return raw;
  },

  async toBase64(uri: string): Promise<string> {
    return FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
  },

  async deletePhoto(uri: string): Promise<void> {
    try {
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists) {
        await FileSystem.deleteAsync(uri, { idempotent: true });
      }
    } catch {
      // ignorar errores de limpieza
    }
  },
};
