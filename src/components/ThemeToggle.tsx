'use client';

import { useTheme } from '@/context/ThemeContext';
import { SunMedium, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={`w-8 h-8 rounded-full ios-glass-pill flex items-center justify-center opacity-60 ${className}`} />
    );
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileTap={{ scale: 0.88 }}
      className={`relative w-8 h-8 rounded-full ios-glass-pill flex items-center justify-center overflow-hidden transition-colors shadow-sm select-none ${className}`}
      title={isDark ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
      aria-label="Alternar tema entre claro e escuro"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.div
            key="moon"
            initial={{ scale: 0.4, rotate: -90, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.4, rotate: 90, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className="text-amber-400 flex items-center justify-center"
          >
            <Moon className="w-4 h-4 fill-amber-400/20" strokeWidth={2.2} />
          </motion.div>
        ) : (
          <motion.div
            key="sun"
            initial={{ scale: 0.4, rotate: 90, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.4, rotate: -90, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className="text-amber-600 flex items-center justify-center"
          >
            <SunMedium className="w-4 h-4" strokeWidth={2.4} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
