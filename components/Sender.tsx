import React, { useState, useEffect, useRef } from 'react';
import { Peer } from 'peerjs';
import { PEER_ID_PREFIX, AUDIO_SOURCES } from '../constants';
import { ConnectionState, AudioSourceType } from '../types';
import { Button } from './Button';
import { ConnectionCodeBox } from './ConnectionCodeBox';

export const Sender: React.FC = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.IDLE);
  const [connectionCode, setConnectionCode] = useState<string>('');
  const [sourceType, setSourceType] = useState<AudioSourceType>(AudioSourceType.SYSTEM);
  const [statusMessage, setStatusMessage] = useState<string>('');
  
  const peerRef = useRef<Peer | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const connectionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      destroyPeer();
    };
  }, []);

  const destroyPeer = () => {
    if (localStream.current) {
      localStream.current.getTracks().forEach(track => track.stop());
      localStream.current = null;
    }
    if (connectionRef.current) {
      connectionRef.current.close();
    }
    if (peerRef.current) {
      peerRef.current.destroy();
      peerRef.current = null;
    }
  };

  const generateCode = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const startSession = async () => {
    destroyPeer(); // Clean up previous session if any
    setStatusMessage('');
    setConnectionState(ConnectionState.GENERATING_CODE);

    try {
      // 1. Get Media Stream
      let stream: MediaStream;

      if (sourceType === AudioSourceType.MICROPHONE) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      } else {
        if (!navigator.mediaDevices?.getDisplayMedia) {
           throw new Error("Sistem sesi paylaşımı bu cihazda desteklenmiyor.");
        }
        stream = await navigator.mediaDevices.getDisplayMedia({ 
            video: true, 
            audio: {
                autoGainControl: false,
                echoCancellation: false,
                noiseSuppression: false,
                sampleRate: 48000
            } 
        });
      }
      localStream.current = stream;

      // 2. Initialize Peer with a random 4 digit code
      const code = generateCode();
      const peerId = `${PEER_ID_PREFIX}${code}`;
      
      const peer = new Peer(peerId);
      peerRef.current = peer;

      peer.on('open', (id) => {
        setConnectionCode(code);
        setConnectionState(ConnectionState.WAITING_FOR_PEER);
        setStatusMessage('Ses hazır. Alıcı bekleniyor...');
      });

      peer.on('error', (err) => {
        console.error('Peer error:', err);
        if (err.type === 'unavailable-id') {
          // Retry with new code if collision (rare)
          startSession(); 
        } else {
          setConnectionState(ConnectionState.ERROR);
          setStatusMessage(`Bağlantı Hatası: ${err.type}`);
        }
      });

      // 3. Listen for connection from Receiver
      peer.on('connection', (conn) => {
        connectionRef.current = conn;
        
        conn.on('open', () => {
          // Receiver connected via data channel. Now call them with the stream.
          // Note: Ideally receiver sends their ID, but conn.peer is the receiver's ID.
          setConnectionState(ConnectionState.CONNECTED);
          setStatusMessage('Alıcı bulundu. Ses aktarılıyor...');
          
          if (localStream.current) {
             const call = peer.call(conn.peer, localStream.current);
             
             call.on('close', () => {
                setConnectionState(ConnectionState.WAITING_FOR_PEER);
                setStatusMessage('Alıcı ayrıldı. Yeni bağlantı bekleniyor...');
             });
          }
        });
      });

    } catch (err: any) {
      console.error("Error starting session:", err);
      setConnectionState(ConnectionState.ERROR);
      setStatusMessage(`Hata: ${err.message || 'Oturum başlatılamadı.'}`);
    }
  };

  const getStatusBadge = () => {
    switch (connectionState) {
      case ConnectionState.CONNECTED:
        return (
          <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
            <span className="text-xs font-semibold text-green-400">BAĞLI - YAYINDA</span>
          </div>
        );
      case ConnectionState.WAITING_FOR_PEER:
        return (
           <div className="flex items-center gap-2 px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full">
            <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-semibold text-yellow-400">ALICI BEKLENİYOR</span>
           </div>
        );
      case ConnectionState.GENERATING_CODE:
        return (
           <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
            <svg className="animate-spin h-3 w-3 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-xs font-semibold text-indigo-400">HAZIRLANIYOR</span>
           </div>
        );
      case ConnectionState.ERROR:
        return (
           <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full"></span>
            <span className="text-xs font-semibold text-red-400">HATA</span>
           </div>
        );
      default:
         return (
           <div className="flex items-center gap-2 px-3 py-1 bg-zinc-700/30 border border-zinc-700/50 rounded-full">
            <span className="w-2.5 h-2.5 bg-zinc-500 rounded-full"></span>
            <span className="text-xs font-semibold text-zinc-400">HAZIR</span>
           </div>
         );
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-4">
        <div className="flex justify-center mb-2">
            {getStatusBadge()}
        </div>
        <h2 className="text-3xl font-bold text-white">Ses Gönder</h2>
        <p className="text-zinc-400">Ses kaynağını seçin ve kodu paylaşın.</p>
      </div>

      <div className="bg-zinc-900/50 backdrop-blur border border-zinc-800 p-6 rounded-2xl shadow-xl">
        {connectionState === ConnectionState.IDLE || connectionState === ConnectionState.ERROR ? (
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-zinc-300 block">Ses Kaynağını Seçin</label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {AUDIO_SOURCES.map(source => (
                  <div key={source.id} className="relative">
                    <input 
                       type="radio" 
                       name="audioSource" 
                       id={source.id} 
                       className="peer sr-only"
                       checked={sourceType === source.id}
                       onChange={() => setSourceType(source.id as AudioSourceType)}
                    />
                    <label 
                      htmlFor={source.id}
                      className="flex flex-col items-center justify-center p-4 rounded-xl border cursor-pointer transition-all h-full
                      bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-750
                      peer-checked:bg-indigo-600 peer-checked:border-indigo-500 peer-checked:text-white peer-checked:shadow-lg peer-checked:shadow-indigo-900/20"
                    >
                      <span className="font-semibold text-sm text-center">{source.label}</span>
                    </label>
                  </div>
                ))}
              </div>

              {sourceType === AudioSourceType.SYSTEM && (
                <div className="p-3 bg-indigo-900/20 border border-indigo-500/30 rounded-lg flex items-start gap-3">
                   <svg className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                   </svg>
                   <p className="text-xs text-indigo-200">
                     <strong>Önemli:</strong> Butona tıkladıktan sonra açılan pencerede 
                     <strong> "Sistem sesini paylaş"</strong> (Share system audio) kutucuğunu işaretleyin.
                   </p>
                </div>
              )}
            </div>
            
            <Button onClick={startSession} className="w-full py-4 text-lg">
              Yayın Başlat
            </Button>
            
            {connectionState === ConnectionState.ERROR && (
                <div className="p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-red-200 text-sm">
                    {statusMessage}
                </div>
            )}
          </div>
        ) : (
            <div className="space-y-8">
                 <ConnectionCodeBox 
                    label="Bağlantı Kodunuz" 
                    code={connectionCode} 
                    description="Bu kodu dinleyici ile paylaşın."
                 />

                 {connectionState === ConnectionState.CONNECTED ? (
                     <div className="flex flex-col items-center gap-3 p-6 bg-green-500/5 rounded-2xl border border-green-500/10">
                        <div className="relative">
                           <div className="absolute -inset-4 bg-green-500/20 rounded-full animate-ping opacity-75"></div>
                           <div className="relative bg-green-500 p-3 rounded-full text-white shadow-lg shadow-green-500/30">
                              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                              </svg>
                           </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mt-2">Yayındasınız</h3>
                        <p className="text-zinc-400 text-sm text-center">Ses şu anda alıcı cihaza aktarılıyor.</p>
                        <Button variant="danger" onClick={() => { destroyPeer(); setConnectionState(ConnectionState.IDLE); }} className="mt-2">
                           Yayını Durdur
                        </Button>
                     </div>
                 ) : (
                     <div className="flex flex-col items-center gap-4 text-zinc-500 p-4">
                        <div className="animate-pulse flex space-x-2">
                           <div className="w-2 h-2 bg-zinc-500 rounded-full"></div>
                           <div className="w-2 h-2 bg-zinc-500 rounded-full"></div>
                           <div className="w-2 h-2 bg-zinc-500 rounded-full"></div>
                        </div>
                        <p className="text-sm">Alıcı cihazın bağlanması bekleniyor...</p>
                        <Button variant="ghost" onClick={() => { destroyPeer(); setConnectionState(ConnectionState.IDLE); }} className="text-zinc-400">
                           İptal Et
                        </Button>
                     </div>
                 )}
            </div>
        )}
      </div>
    </div>
  );
};