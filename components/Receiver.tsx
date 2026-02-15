import React, { useState, useEffect, useRef } from 'react';
import { RTC_CONFIG } from '../constants';
import { ConnectionState } from '../types';
import { Button } from './Button';
import { ConnectionCodeBox } from './ConnectionCodeBox';

export const Receiver: React.FC = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.IDLE);
  const [remoteOffer, setRemoteOffer] = useState<string>('');
  const [localAnswer, setLocalAnswer] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    return () => {
      if (peerConnection.current) {
        peerConnection.current.close();
      }
    };
  }, []);

  const handleGenerateAnswer = async () => {
    if (!remoteOffer) return;
    setStatusMessage('');
    try {
      const pc = new RTCPeerConnection(RTC_CONFIG);
      peerConnection.current = pc;

      pc.ontrack = (event) => {
        if (audioRef.current && event.streams[0]) {
          audioRef.current.srcObject = event.streams[0];
          audioRef.current.play().catch(e => {
            console.warn("Autoplay blocked:", e);
            setStatusMessage("Ses hazır. Dinlemek için 'Sesi Oynat' butonuna basın.");
          });
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate === null) {
          if (pc.localDescription) {
            const answerJson = JSON.stringify(pc.localDescription);
            setLocalAnswer(btoa(answerJson));
            setConnectionState(ConnectionState.CONNECTED);
          }
        }
      };

      const offerDesc = JSON.parse(atob(remoteOffer));
      await pc.setRemoteDescription(new RTCSessionDescription(offerDesc));

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

    } catch (err: any) {
      console.error("Error generating answer:", err);
      setConnectionState(ConnectionState.ERROR);
      setStatusMessage("Geçersiz Kod veya bağlantı hatası.");
    }
  };

  const manualPlay = () => {
      if(audioRef.current) {
          audioRef.current.play();
          setStatusMessage("Ses oynatılıyor...");
      }
  }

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
            <span className="text-xs font-semibold text-green-400">BAĞLI - DİNLENİYOR</span>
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
        <h2 className="text-3xl font-bold text-white">Ses Al (Dinle)</h2>
        <p className="text-zinc-400">Gönderici cihaza bağlanarak sesi dinleyin.</p>
      </div>

      <div className="bg-zinc-900/50 backdrop-blur border border-zinc-800 p-6 rounded-2xl shadow-xl space-y-6">
        <audio ref={audioRef} controls className="hidden" />

        {/* Step 1: Input Offer */}
        <div className="space-y-2">
            <div className="flex items-center gap-3">
                 <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">1</span>
                 <h3 className="font-semibold text-zinc-200">Göndericiden Gelen Kodu Yapıştır</h3>
            </div>
            <textarea
                value={remoteOffer}
                onChange={(e) => setRemoteOffer(e.target.value)}
                placeholder="Gönderici cihazdan gelen kodu buraya yapıştırın..."
                disabled={connectionState !== ConnectionState.IDLE && connectionState !== ConnectionState.ERROR}
                className="w-full h-24 bg-zinc-950 text-xs text-zinc-300 font-mono p-3 rounded-lg border border-zinc-800 focus:ring-1 focus:ring-indigo-500 outline-none resize-none disabled:opacity-50"
            />
            {connectionState === ConnectionState.IDLE || connectionState === ConnectionState.ERROR ? (
                <Button onClick={handleGenerateAnswer} disabled={!remoteOffer} className="w-full">
                    Bağlantı Kodu Oluştur
                </Button>
            ) : null}
            {connectionState === ConnectionState.ERROR && (
                <p className="text-red-400 text-sm mt-2">{statusMessage}</p>
            )}
        </div>

        {/* Step 2: Show Answer */}
        {localAnswer && (
            <div className="space-y-2 pt-4 border-t border-zinc-800">
                <div className="flex items-center gap-3">
                     <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-700 text-xs font-bold text-white">2</span>
                     <h3 className="font-semibold text-zinc-200">Bu Kodu Göndericiye İlet</h3>
                </div>
                <ConnectionCodeBox 
                    label="Bağlantı Yanıtı" 
                    code={localAnswer} 
                    description="Bu kodu kopyalayın ve Gönderici cihaza vererek bağlantıyı tamamlayın."
                />
                
                <div className="pt-4 flex flex-col items-center gap-3">
                     <div className="p-4 w-full bg-green-900/20 border border-green-900/50 rounded-lg text-center text-green-200 text-sm">
                         {statusMessage || "Ses akışı bekleniyor..."}
                     </div>
                     <Button variant="secondary" onClick={manualPlay} className="w-full">
                         Sesi Oynat / Sesi Aç
                     </Button>
                     <p className="text-xs text-zinc-500">
                         Not: Tarayıcılar otomatik ses oynatmayı engelleyebilir. Ses gelmiyorsa yukarıdaki butona basın.
                     </p>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};