import React, { useState } from 'react';
import { Button } from './Button';

interface ConnectionCodeBoxProps {
  label: string;
  code: string;
  description: string;
}

export const ConnectionCodeBox: React.FC<ConnectionCodeBoxProps> = ({ label, code, description }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  if (!code) return null;

  return (
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4 text-center">
      <div className="space-y-1">
        <label className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">{label}</label>
        <p className="text-xs text-zinc-500">{description}</p>
      </div>
      
      <div 
        className="relative group cursor-pointer"
        onClick={handleCopy}
      >
        <div className="text-6xl md:text-7xl font-mono font-bold tracking-[0.2em] text-white py-6 bg-zinc-950 rounded-2xl border-2 border-dashed border-zinc-800 group-hover:border-indigo-500/50 transition-colors select-all">
          {code}
        </div>
        
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 rounded-2xl backdrop-blur-sm">
           <span className="text-white font-medium flex items-center gap-2">
             {copied ? (
               <>
                 <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                 </svg>
                 Kopyalandı
               </>
             ) : (
               <>
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                 </svg>
                 Kopyalamak için tıkla
               </>
             )}
           </span>
        </div>
      </div>
    </div>
  );
};