import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: SectionHeadingProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 tablet:mb-10 tablet:flex-row tablet:items-end tablet:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <span className="mb-3 block text-[11px] font-bold uppercase tracking-luxe text-tobacco">
            {eyebrow}
          </span>
        ) : null}
        <h2 className="font-display text-3xl leading-none text-noir tablet:text-4xl">{title}</h2>
        {description ? (
          <p className="mt-3 max-w-xl text-[13px] leading-6 text-noir/65 tablet:text-sm">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
