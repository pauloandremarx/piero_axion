interface HighlightTextProps {
  text: string;
  query?: string;
}

export default function HighlightText({ text, query }: HighlightTextProps) {
  if (!query?.trim()) return text;

  const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${safeQuery})`, 'gi'));

  return parts.map((part: string, index: number) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={`${part}-${index}`} className="rounded bg-tobacco/15 px-1 text-tobacco">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
