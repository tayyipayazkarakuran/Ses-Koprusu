import { AudioSourceType } from './types';

export const APP_NAME = "Ses Köprüsü";
export const APP_VERSION = "1.0.0";

// Prefix to ensure our 4-digit codes don't collide easily with other PeerJS users
export const PEER_ID_PREFIX = "ses-koprusu-v1-";

export const AUDIO_SOURCES = [
  { id: AudioSourceType.MICROPHONE, label: "Mikrofon" },
  { id: AudioSourceType.SYSTEM, label: "Sistem Sesi (Sadece Masaüstü)" },
];