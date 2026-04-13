import type { BreadcrumbItem } from '@/types/domain';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Container from './Container';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <Container className="pb-3 pt-6 tablet:pt-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2.5 text-[10px] font-bold uppercase tracking-[0.25em] text-noir/30">
        {items.map((item: BreadcrumbItem, index: number) => {
          const isLast = index === items.length - 1;
          return (
            <div key={`${item.label}-${index}`} className="flex items-center gap-2.5">
              {item.to && !isLast ? (
                <Link to={item.to} className="transition-colors hover:text-tobacco">
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? 'text-noir/60' : ''}>{item.label}</span>
              )}
              {!isLast ? <ChevronRight className="h-3 w-3 text-noir/20" strokeWidth={3} /> : null}
            </div>
          );
        })}
      </nav>
    </Container>
  );
}
