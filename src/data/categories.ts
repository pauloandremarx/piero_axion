import type { Category } from '@/types/domain';

export const categories: Category[] = [
  {
    id: 'homem',
    label: 'Homem',
    slug: 'homem',
    subcategories: ['Camisa', 'Vestido', 'Chapéu'],
  },
  {
    id: 'mulher',
    label: 'Mulher',
    slug: 'mulher',
    subcategories: ['Camisa', 'Vestido', 'Chapéu'],
  },
];
