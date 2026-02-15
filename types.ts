export enum AppMode {
  HOME = 'HOME',
  SENDER = 'SENDER',
  RECEIVER = 'RECEIVER',
}

export enum ConnectionState {
  IDLE = 'IDLE',
  CREATING_OFFER = 'CREATING_OFFER',
  WAITING_FOR_ANSWER = 'WAITING_FOR_ANSWER',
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