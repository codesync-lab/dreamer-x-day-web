'use client';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

/** The fade-up every home section uses on scroll. Its own client file so the
 *  sections that use it (HowItWorks, DailyBonus...) stay server components. */
export default function FadeUp({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      {children}
    </motion.div>
  );
}
