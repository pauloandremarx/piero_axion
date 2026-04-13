interface SummaryCard {
  label: string;
  value: string;
}

export default function AdminSummaryCards({ items }: { items: SummaryCard[] }) {
  return (
    <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 border border-noir/10 bg-white p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">{item.label}</p>
          <p className="mt-4 truncate font-display text-3xl">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
