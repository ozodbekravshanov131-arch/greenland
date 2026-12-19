import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

type BadgeVariant = 'green' | 'amber' | 'red' | 'gray';

const STYLES: Record<BadgeVariant, string> = {
  green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300',
  gray: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

const ICONS = {
  green: CheckCircle2,
  amber: AlertTriangle,
  red: XCircle,
  gray: Info,
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export default function Badge({ children, variant = 'gray', className = '' }: BadgeProps) {
  const Icon = ICONS[variant];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STYLES[variant]} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {children}
    </span>
  );
}
