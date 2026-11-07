'use client';

import { useState, useEffect } from 'react';
import { Check, AlertCircle } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  type?: 'info' | 'success' | 'error';
}

let toastListeners: Array<(msg: ToastMessage) => void> = [];

export function showToast(text: string, type: 'info' | 'success' | 'error' = 'info') {
  const msg: ToastMessage = { id: Math.random().toString(36), text, type };
  toastListeners.forEach((fn) => fn(msg));
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const handler = (msg: ToastMessage) => {
      setToasts((prev) => [...prev, msg]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== msg.id));
      }, 3000);
    };

    toastListeners.push(handler);
    return () => {
      toastListeners = toastListeners.filter((fn) => fn !== handler);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none max-w-[90vw]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto bg-phantom-black text-phantom-bg px-5 py-3 rounded-full text-xs font-semibold shadow-elevated border border-phantom-gold/40 animate-fade-in flex items-center gap-2"
        >
          {t.type === 'success' && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
          {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}
