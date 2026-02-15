export enum AppMode {
  HOME = 'HOME',
  SENDER = 'SENDER',
  RECEIVER = 'RECEIVER',
}

export enum ConnectionState {
  IDLE = 'IDLE',
  GENERATING_CODE = 'GENERATING_CODE',
  WAITING_FOR_PEER = 'WAITING_FOR_PEER', // Code ready, waiting for receiver
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export enum AudioSourceType {
  MICROPHONE = 'MICROPHONE',
  SYSTEM = 'SYSTEM',
}