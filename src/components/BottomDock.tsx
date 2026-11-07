'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeftRight, Coins, Clock, Settings } from 'lucide-react';

export function BottomDock() {
  const pathname = usePathname();

  const navItems = [
    { label: 'Trocar', href: '/', icon: ArrowLeftRight },
    { label: 'Moedas', href: '/coins', icon: Coins },
    { label: 'Atividade', href: '/history', icon: Clock },
    { label: 'Ajustes', href: '/settings', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none pb-safe">
      <div className="max-w-[480px] mx-auto px-4 pb-4">
        <nav className="pointer-events-auto bg-white/95 backdrop-blur-xl border border-phantom-border rounded-full shadow-dock px-3 py-2 flex items-center justify-around">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'text-phantom-black font-bold scale-105'
                    : 'text-phantom-muted hover:text-phantom-charcoal font-medium'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    isActive ? 'text-phantom-black' : 'text-phantom-muted'
                  }`}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span className="text-[11px] mt-0.5 tracking-tight">{item.label}</span>
                {isActive && (
                  <span className="absolute -bottom-1 w-1.5 h-1.5 rounded-full bg-phantom-gold" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
