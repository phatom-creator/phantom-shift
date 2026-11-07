'use client';

import Link from 'next/link';
import { ArrowLeftRight, Activity } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { APP_CONFIG } from '@/lib/constants';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-phantom-bg/80 backdrop-blur-xl border-b border-phantom-border/60 px-4 py-3">
      <div className="max-w-[480px] mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-phantom-black text-phantom-bg flex items-center justify-center shadow-sm group-hover:scale-105 active:scale-95 transition-transform">
            <ArrowLeftRight className="w-4 h-4 text-phantom-gold" strokeWidth={2.5} />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-phantom-black">
            {APP_CONFIG.name}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full ios-glass-pill text-[11px] font-semibold text-phantom-charcoal">
            <Activity className="w-3 h-3 text-emerald-500 animate-pulse" />
            <span>Rede Online</span>
          </div>
        </div>
      </div>
    </header>
  );
}
