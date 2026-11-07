'use client';

import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export function QrCode({ value, size = 220, className = '' }: QrCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!canvasRef.current || !value) return;

    setError(false);
    QRCode.toCanvas(
      canvasRef.current,
      value,
      {
        width: size,
        margin: 1,
        color: {
          dark: '#0F0F0F',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'M',
      },
      (err) => {
        if (err) {
          console.error('[QRCode] Erro ao desenhar QR code local:', err);
          setError(true);
        }
      }
    );
  }, [value, size]);

  if (error) {
    return (
      <div
        style={{ width: size, height: size }}
        className="flex items-center justify-center p-4 text-center text-xs text-phantom-muted bg-white border border-phantom-border rounded-xl"
      >
        Endereço pronto para cópia
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center justify-center bg-white p-3.5 rounded-2xl border border-phantom-border shadow-card ${className}`}>
      <canvas ref={canvasRef} className="rounded-lg block" />
    </div>
  );
}
