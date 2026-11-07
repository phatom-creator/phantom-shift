'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeftRight, Clock, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { CryptoIcon } from './CryptoIcon';
import { useLanguage } from '@/context/LanguageContext';

export function BottomDock() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems = [
    { label: t('swap'), href: '/', icon: ArrowLeftRight },
    { label: t('coins'), href: '/coins', icon: CryptoIcon },
    { label: t('activity'), href: '/history', icon: Clock },
    { label: t('settings'), href: '/settings', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 pointer-events-none pb-safe">
      <div className="max-w-[480px] mx-auto px-4 pb-4">
        <nav className="pointer-events-auto ios-glass-dock rounded-full px-2 py-1.5 flex items-center justify-between relative shadow-dock">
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
                className="relative flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-full transition-colors select-none"
              >
                {/* Indicador deslizante estilo Apple iOS com física de mola instantânea */}
                {isActive && (
                  <motion.div
                    layoutId="dock-active-pill"
                    className="absolute inset-0 bg-neutral-900 dark:bg-white/15 dark:border dark:border-white/20 rounded-full shadow-md z-0"
                    transition={{
                      type: 'spring',
                      stiffness: 520,
                      damping: 36,
                      mass: 0.5,
                    }}
                  />
                )}

                {/* Conteúdo do botão com haptic bounce ao toque */}
                <motion.div
                  className="relative z-10 flex flex-col items-center justify-center"
                  whileTap={{ scale: 0.93 }}
                  transition={{ duration: 0.1 }}
                >
                  <Icon
                    className={`w-4 h-4 transition-colors duration-200 ${
                      isActive ? 'text-white dark:text-phantom-gold' : 'text-phantom-muted'
                    }`}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  <span
                    className={`text-[10px] mt-0.5 tracking-tight font-medium transition-colors duration-200 ${
                      isActive ? 'text-white dark:text-phantom-gold font-bold' : 'text-phantom-muted'
                    }`}
                  >
                    {item.label}
                  </span>
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
