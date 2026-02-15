import React, { useState } from 'react';
import { Header } from './components/Header';
import { Sender } from './components/Sender';
import { Receiver } from './components/Receiver';
import { AppMode } from './types';

function App() {
  const [mode, setMode] = useState<AppMode>(AppMode.HOME);

  const renderContent = () => {
    switch (mode) {
      case AppMode.SENDER:
        return <Sender />;
      case AppMode.RECEIVER:
        return <Receiver />;
      case AppMode.HOME:
      default:
        return (
          <div className="max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center space-y-12 animate-fade-in">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tight">
                Cihazlar Arası <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                  Ses Paylaşımı
                </span>
              </h2>
              <p className="text-lg text-zinc-400 max-w-xl mx-auto">
                Sunucu yok. Üyelik yok. Tarayıcınız üzerinden cihazlar arası doğrudan ve güvenli ses aktarımı.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 w-full max-w-2xl px-4">
              <button 
                onClick={() => setMode(AppMode.SENDER)}
                className="group relative overflow-hidden p-8 bg-zinc-900 border border-zinc-800 rounded-3xl hover:border-indigo-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-900/20 text-left"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg className="w-24 h-24 text-indigo-500" fill="currentColor" viewBox="0 0 24 24">
                     <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                     <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                  </svg>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-2">Ses Göndermek İstiyorum</h3>
                <p className="text-zinc-400 text-sm">Bu cihazı mikrofon veya sistem sesi kaynağı olarak kullan.</p>
                <div className="mt-6 flex items-center text-indigo-400 text-sm font-medium group-hover:translate-x-1 transition-transform">
                  Göndermeye Başla <span className="ml-2">→</span>
                </div>
              </button>

              <button 
                onClick={() => setMode(AppMode.RECEIVER)}
                className="group relative overflow-hidden p-8 bg-zinc-900 border border-zinc-800 rounded-3xl hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-900/20 text-left"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg className="w-24 h-24 text-purple-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                  </svg>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-2">Ses Dinlemek İstiyorum</h3>
                <p className="text-zinc-400 text-sm">Bu cihazı hoparlör olarak kullanarak yayını dinle.</p>
                <div className="mt-6 flex items-center text-purple-400 text-sm font-medium group-hover:translate-x-1 transition-transform">
                  Dinlemeye Başla <span className="ml-2">→</span>
                </div>
              </button>
            </div>
            
            <div className="pt-8 border-t border-zinc-800 w-full max-w-xl">
               <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-8 text-zinc-500 text-sm">
                  <div className="flex items-center justify-center gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                     Peer-to-Peer (Eşler Arası)
                  </div>
                   <div className="flex items-center justify-center gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                     Uçtan Uca Şifreli
                  </div>
                   <div className="flex items-center justify-center gap-2">
                     <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                     Düşük Gecikme
                  </div>
               </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-zinc-950">
      <Header 
        onGoHome={() => setMode(AppMode.HOME)}
      />
      
      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;