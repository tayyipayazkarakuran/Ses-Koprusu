import React, { useState, useEffect, useRef } from 'react';
import { Peer } from 'peerjs';
import { PEER_ID_PREFIX } from '../constants';
import { ConnectionState } from '../types';
import { Button } from './Button';

export const Receiver: React.FC = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.IDLE);
  const [inputCode, setInputCode] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  
  const peerRef = useRef<Peer | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    return () => {
      destroyPeer();
    };
  }, []);

  const destroyPeer = () => {
    if (peerRef.current) {
      peerRef.current.destroy();
      peerRef.current = null;
    }
  };

  const handleConnect = async () => {
    if (inputCode.length !== 4) return;
    
    setStatusMessage('');
    setConnectionState(ConnectionState.CONNECTING);
    destroyPeer();

    try {
      // 1. Create a receiver peer (random ID)
      const peer = new Peer();
      peerRef.current = peer;

      peer.on('open', (id) => {
        // 2. Connect to the Sender
        const targetPeerId = `${PEER_ID_PREFIX}${inputCode}`;
        const conn = peer.connect(targetPeerId);

        conn.on('open', () => {
           setConnectionState(ConnectionState.WAITING_FOR_PEER); // Connected signalling, waiting for stream
           setStatusMessage('Bağlandı. Yayın bekleniyor...');
        });

        conn.on('error', (err) => {
           console.error("Connection Error:", err);
           setConnectionState(ConnectionState.ERROR);
           setStatusMessage("Bağlantı hatası. Kodun doğru olduğundan emin olun.");
        });

        // 3. Wait for the Sender to call us
        peer.on('call', (call) => {
           setConnectionState(ConnectionState.CONNECTED);
           setStatusMessage('Yayın alınıyor...');
           
           // Answer the call (we don't send a stream back)
           call.answer(); 

           call.on('stream', (remoteStream) => {
              if (audioRef.current) {
                 audioRef.current.srcObject = remoteStream;
                 // Attempt to play automatically
                 const playPromise = audioRef.current.play();
                 if (playPromise !== undefined) {
                    playPromise.catch(error => {
                        console.warn("Autoplay blocked:", error);
                        // Even if blocked, we update status, user might have interacted enough
                        setStatusMessage("Ses yayını aktif. (Otomatik oynatma tarayıcı tarafından engellenirse sayfaya tıklayın)");
                    });
                 }
              }
           });
           
           call.on('close', () => {
              setConnectionState(ConnectionState.ERROR);
              setStatusMessage("Yayın sonlandı.");
           });
        });
      });

      peer.on('error', (err) => {
        console.error('Peer error:', err);
        setConnectionState(ConnectionState.ERROR);
        if (err.type === 'peer-unavailable') {
           setStatusMessage("Bu koda sahip bir yayın bulunamadı.");
        } else {
           setStatusMessage(`Hata: ${err.type}`);
        }
      });

    } catch (err: any) {
      console.error("Error init receiver:", err);
      setConnectionState(ConnectionState.ERROR);
      setStatusMessage("Başlatılamadı.");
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
            <span className="text-xs font-semibold text-green-400">BAĞLI - DİNLENİYOR</span>
          </div>
        );
      case ConnectionState.CONNECTING:
        return (
           <div className="flex items-center gap-2 px-3 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded-full">
            <svg className="animate-spin h-3 w-3 text-yellow-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-xs font-semibold text-yellow-400">BAĞLANIYOR</span>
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
        <h2 className="text-3xl font-bold text-white">Ses Dinle</h2>
        <p className="text-zinc-400">Göndericiden aldığınız kodu girerek bağlanın.</p>
      </div>

      <div className="bg-zinc-900/50 backdrop-blur border border-zinc-800 p-6 rounded-2xl shadow-xl space-y-6">
        <audio ref={audioRef} autoPlay playsInline className="hidden" />

        {connectionState !== ConnectionState.CONNECTED ? (
           <div className="space-y-6">
               <div className="space-y-2">
                   <label className="text-sm font-medium text-zinc-300">4 Haneli Bağlantı Kodu</label>
                   <div className="flex gap-2">
                       <input
                           type="text"
                           inputMode="numeric"
                           pattern="[0-9]*"
                           maxLength={4}
                           value={inputCode}
                           onChange={(e) => setInputCode(e.target.value.replace(/[^0-9]/g, ''))}
                           placeholder="0000"
                           className="w-full bg-zinc-950 text-2xl font-mono text-center tracking-[0.5em] text-white p-4 rounded-xl border border-zinc-700 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:tracking-normal placeholder:text-zinc-700"
                           disabled={connectionState === ConnectionState.CONNECTING}
                       />
                   </div>
                   <p className="text-xs text-zinc-500">Gönderici ekranda yazan 4 haneli kodu buraya girin.</p>
               </div>

               <Button 
                   onClick={handleConnect} 
                   disabled={inputCode.length !== 4 || connectionState === ConnectionState.CONNECTING} 
                   className="w-full py-4 text-lg"
               >
                   {connectionState === ConnectionState.CONNECTING ? 'Bağlanılıyor...' : 'Bağlan ve Dinle'}
               </Button>
               
               {connectionState === ConnectionState.ERROR && (
                   <div className="p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-red-200 text-sm text-center">
                       {statusMessage}
                   </div>
               )}
           </div>
        ) : (
            <div className="space-y-6">
                <div className="flex flex-col items-center gap-6 py-8">
                     <div className="relative">
                         <div className="absolute inset-0 bg-indigo-500/30 rounded-full blur-xl animate-pulse"></div>
                         <div className="relative w-32 h-32 bg-zinc-950 rounded-full border-4 border-indigo-500 flex items-center justify-center">
                            {/* Animated sound waves */}
                            <div className="flex items-end gap-1 h-12">
                                <span className="w-1.5 bg-indigo-500 rounded-full animate-[bounce_1s_infinite] h-6"></span>
                                <span className="w-1.5 bg-indigo-500 rounded-full animate-[bounce_1.2s_infinite] h-10"></span>
                                <span className="w-1.5 bg-indigo-500 rounded-full animate-[bounce_0.8s_infinite] h-8"></span>
                                <span className="w-1.5 bg-indigo-500 rounded-full animate-[bounce_1.1s_infinite] h-12"></span>
                                <span className="w-1.5 bg-indigo-500 rounded-full animate-[bounce_0.9s_infinite] h-5"></span>
                            </div>
                         </div>
                     </div>
                     
                     <div className="text-center space-y-2">
                        <h3 className="text-xl font-semibold text-white">Ses Oynatılıyor</h3>
                        <p className="text-sm text-zinc-400">{statusMessage}</p>
                     </div>
                </div>
                
                <Button variant="ghost" onClick={() => { destroyPeer(); setConnectionState(ConnectionState.IDLE); setInputCode(''); }} className="w-full text-zinc-500 hover:text-red-400">
                    Bağlantıyı Kes
                </Button>
            </div>
        )}
      </div>
    </div>
  );
};