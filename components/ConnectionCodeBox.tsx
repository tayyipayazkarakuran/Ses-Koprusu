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
    <div className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-zinc-300">{label}</label>
        {copied && <span className="text-xs text-green-400 font-medium">Kopyalandı!</span>}
      </div>
      <p className="text-xs text-zinc-500">{description}</p>
      <div className="relative">
        <textarea
          readOnly
          value={code}
          className="w-full h-24 bg-zinc-950 text-xs text-zinc-400 font-mono p-3 rounded-lg border border-zinc-800 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
        />
        <div className="absolute bottom-2 right-2">
           <Button variant="secondary" onClick={handleCopy} className="!py-1 !px-3 !text-xs">
             {copied ? 'Kopyalandı' : 'Kodu Kopyala'}
           </Button>
        </div>
      </div>
    </div>
  );
};