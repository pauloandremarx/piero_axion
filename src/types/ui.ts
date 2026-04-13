import type { ReactNode } from 'react';

export interface BaseComponentProps {
  className?: string;
  children?: ReactNode;
}

export type ProductCardVariant = 'compact' | 'default' | 'detailed';
export type ProductCardTone = 'light' | 'dark';
