'use client';

import Link from 'next/link';
import { Activity } from 'lucide-react';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full bg-phantom-bg/80 backdrop-blur-xl border-b border-phantom-border/60 px-4 py-2.5">
      <div className="max-w-[480px] mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="group relative flex items-center select-none active:scale-95 transition-transform"
          title="Phantom Swap - Início"
        >
          {/* Logo Principal com Efeito Cyber Glitch */}
          <div className="relative flex items-center">
            {/* Dark Mode Base Logo (White) */}
            <img
              src="/logo.png"
              alt="Phantom Swap"
              className="hidden dark:block h-10 sm:h-11 w-auto object-contain transition-transform group-hover:scale-105"
            />
            {/* Light Mode Base Logo (Dark Charcoal) */}
            <img
              src="/logo-dark.png"
              alt="Phantom Swap"
              className="block dark:hidden h-10 sm:h-11 w-auto object-contain transition-transform group-hover:scale-105"
            />

            {/* Glitch Overlay Layers - Dark Mode */}
            <img
              src="/logo.png"
              alt=""
              aria-hidden="true"
              className="glitch-layer-1 hidden dark:block absolute inset-0 h-10 sm:h-11 w-auto object-contain pointer-events-none"
            />
            <img
              src="/logo.png"
              alt=""
              aria-hidden="true"
              className="glitch-layer-2 hidden dark:block absolute inset-0 h-10 sm:h-11 w-auto object-contain pointer-events-none"
            />

            {/* Glitch Overlay Layers - Light Mode */}
            <img
              src="/logo-dark.png"
              alt=""
              aria-hidden="true"
              className="glitch-layer-1 block dark:hidden absolute inset-0 h-10 sm:h-11 w-auto object-contain pointer-events-none"
            />
            <img
              src="/logo-dark.png"
              alt=""
              aria-hidden="true"
              className="glitch-layer-2 block dark:hidden absolute inset-0 h-10 sm:h-11 w-auto object-contain pointer-events-none"
            />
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
