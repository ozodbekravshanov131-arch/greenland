import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export default function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-emerald-100/60 dark:bg-emerald-900 dark:ring-emerald-800 ${className}`}
    >
      {children}
    </div>
  );
}
