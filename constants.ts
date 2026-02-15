import { AudioSourceType } from './types';

export const APP_NAME = "Ses Köprüsü";
export const APP_VERSION = "1.0.0";

export const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export const AUDIO_SOURCES = [
  { id: AudioSourceType.MICROPHONE, label: "Mikrofon" },
  { id: AudioSourceType.SYSTEM, label: "Sistem Sesi (Sadece Masaüstü)" },
];