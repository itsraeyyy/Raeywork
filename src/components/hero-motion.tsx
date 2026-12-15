"use client";

import React from "react";
import { motion } from "motion/react";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function HeroReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0.92, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
