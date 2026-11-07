'use client';

import Link from 'next/link';
import { ArrowLeftRight } from 'lucide-react';
import { APP_CONFIG } from '@/lib/constants';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-phantom-bg/90 backdrop-blur-md border-b border-phantom-border px-4 py-3">
      <div className="max-w-[480px] mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-phantom-black text-phantom-bg flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <ArrowLeftRight className="w-4 h-4 text-phantom-gold" strokeWidth={2.5} />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-phantom-black">
            {APP_CONFIG.name}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-phantom-border text-[11px] font-semibold text-phantom-charcoal shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>PWA Ativo</span>
          </div>
        </div>
      </div>
    </header>
  );
}
