import type { HTMLAttributes, ReactNode } from 'react';

export function Card({
  children,
  className = '',
  ...rest
}: { children: ReactNode; className?: string } & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'className'>) {
  return (
    <div
      {...rest}
      className={`rounded-xl border border-border bg-card p-6 text-card-foreground ${className}`}
    >
      {children}
    </div>
  );
}
