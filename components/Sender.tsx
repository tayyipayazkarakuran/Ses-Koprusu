import React, { useState, useEffect, useRef } from 'react';
import { RTC_CONFIG, AUDIO_SOURCES } from '../constants';
import { ConnectionState, AudioSourceType } from '../types';
import { Button } from './Button';
import { ConnectionCodeBox } from './ConnectionCodeBox';

export const Sender: React.FC = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.IDLE);
  const [localOffer, setLocalOffer] = useState<string>('');
  const [remoteAnswer, setRemoteAnswer] = useState<string>('');
  const [sourceType, setSourceType] = useState<AudioSourceType>(AudioSourceType.SYSTEM);
  const [statusMessage, setStatusMessage] = useState<string>('');
  
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const localStream = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (localStream.current) {
        localStream.current.getTracks().forEach(track => track.stop());
      }
      if (peerConnection.current) {
        peerConnection.current.close();
      }
    };
  }, []);

  const startCapture = async () => {
    setStatusMessage('');
    try {
      let stream: MediaStream;

      if (sourceType === AudioSourceType.MICROPHONE) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      } else {
        // Check if getDisplayMedia is supported (often not on mobile)
        if (!navigator.mediaDevices?.getDisplayMedia) {
           throw new Error("Sistem sesi paylaşımı bu cihazda desteklenmiyor. Lütfen Mikrofon seçeneğini deneyin.");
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
      
      const pc = new RTCPeerConnection(RTC_CONFIG);
      peerConnection.current = pc;

      stream.getAudioTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      pc.onicecandidate = (event) => {
        if (event.candidate === null) {
            if (pc.localDescription) {
                const offerJson = JSON.stringify(pc.localDescription);
                setLocalOffer(btoa(offerJson));
            }
        }
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      setConnectionState(ConnectionState.WAITING_FOR_ANSWER);
      setStatusMessage('Ses yakalandı. Karşı tarafın bağlanması bekleniyor...');

    } catch (err: any) {
      console.error("Error starting capture:", err);
      setConnectionState(ConnectionState.ERROR);
      setStatusMessage(`Hata: ${err.message || 'Ses yakalanamadı.'}`);
    }
  };

  const handleConnect = async () => {
    if (!peerConnection.current || !remoteAnswer) return;
    try {
      const answerDesc = JSON.parse(atob(remoteAnswer));
      await peerConnection.current.setRemoteDescription(new RTCSessionDescription(answerDesc));
      setConnectionState(ConnectionState.CONNECTED);
      setStatusMessage('Bağlandı! Ses aktarımı başladı.');
    } catch (err) {
      console.error("Invalid Answer:", err);
      setStatusMessage('Hata: Geçersiz bağlantı kodu.');
    }
  };

  // Helper to get status visual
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
      case ConnectionState.WAITING_FOR_ANSWER:
        return (
           <div className="flex items-center gap-2 px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full">
            <span className="w-2.5 h-2.5 bg-yellow-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-semibold text-yellow-400">BEKLENİYOR</span>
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
        <p className="text-zinc-400">Bu cihazdan ses yakalayın ve başka bir cihaza aktarın.</p>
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
                     <strong>Önemli:</strong> "Yakalama Başlat" butonuna tıkladıktan sonra açılan tarayıcı penceresinde 
                     <strong> "Sistem sesini paylaş"</strong> (Share system audio) kutucuğunu işaretlemeyi unutmayın.
                     <br/><span className="opacity-75 block mt-1">Mobil cihazlar sistem sesi paylaşımını desteklemeyebilir.</span>
                   </p>
                </div>
              )}
            </div>
            
            <Button onClick={startCapture} className="w-full py-4 text-lg">
              Yakalama Başlat
            </Button>
            
            {connectionState === ConnectionState.ERROR && (
                <div className="p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-red-200 text-sm">
                    {statusMessage}
                </div>
            )}
          </div>
        ) : (
            <div className="space-y-6">
                 {/* Step 1: Show Offer */}
                 <div className="space-y-2">
                    <div className="flex items-center gap-3">
                         <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">1</span>
                         <h3 className="font-semibold text-zinc-200">Bu Kodu Paylaş</h3>
                    </div>
                    <ConnectionCodeBox 
                        label="Bağlantı Kodu" 
                        code={localOffer} 
                        description="Bu kodu kopyalayın ve sesi dinleyecek olan 'Alıcı' cihaza yapıştırın."
                    />
                 </div>

                 {/* Step 2: Receive Answer */}
                 <div className="space-y-2">
                    <div className="flex items-center gap-3">
                         <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-xs font-bold text-white">2</span>
                         <h3 className="font-semibold text-zinc-200">Alıcıdan Gelen Kodu Yapıştır</h3>
                    </div>
                    <textarea
                        value={remoteAnswer}
                        onChange={(e) => setRemoteAnswer(e.target.value)}
                        placeholder="Alıcı cihazdan gelen kodu buraya yapıştırın..."
                        className="w-full h-24 bg-zinc-950 text-xs text-zinc-300 font-mono p-3 rounded-lg border border-zinc-800 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
                    />
                 </div>

                 <Button 
                    onClick={handleConnect} 
                    disabled={!remoteAnswer || connectionState === ConnectionState.CONNECTED} 
                    className="w-full"
                    variant={connectionState === ConnectionState.CONNECTED ? 'secondary' : 'primary'}
                 >
                    {connectionState === ConnectionState.CONNECTED ? 'Bağlantı Kuruldu' : 'Bağlan'}
                 </Button>

                 {connectionState === ConnectionState.CONNECTED && (
                     <div className="mt-4 p-4 bg-green-900/20 border border-green-900/50 rounded-lg text-green-200 text-center text-sm">
                         {statusMessage}
                     </div>
                 )}
            </div>
        )}
      </div>
    </div>
  );
};