'use client';

import Link from 'next/link';
import { ArrowLeftRight, Activity } from 'lucide-react';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';
import { APP_CONFIG } from '@/lib/constants';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-phantom-bg/80 backdrop-blur-xl border-b border-phantom-border/60 px-4 py-3">
      <div className="max-w-[480px] mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group select-none">
          <div className="w-9 h-9 rounded-xl bg-neutral-900 dark:bg-white/10 border border-black/5 dark:border-white/15 text-white flex items-center justify-center shadow-sm group-hover:scale-105 active:scale-95 transition-all">
            <ArrowLeftRight className="w-4 h-4 text-phantom-gold" strokeWidth={2.5} />
          </div>
          <div className="flex items-baseline tracking-[-0.035em]">
            <span className="font-brand font-black text-[20px] text-phantom-black">
              Phantom
            </span>
            <span className="font-brand font-bold text-[20px] text-phantom-gold ml-1">
              Shift
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <AnimatedThemeToggler className="w-8 h-8 rounded-full ios-glass-pill shadow-sm hover:scale-105 active:scale-90 transition-transform" />
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full ios-glass-pill text-[11px] font-semibold text-phantom-charcoal">
            <Activity className="w-3 h-3 text-emerald-500 animate-pulse" />
            <span>Rede Online</span>
          </div>
        </div>
      </div>
    </header>
  );
}
