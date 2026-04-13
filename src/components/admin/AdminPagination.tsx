interface AdminPaginationProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

function getRangeStart(currentPage: number, pageSize: number, totalItems: number) {
  if (totalItems === 0) {
    return 0;
  }

  return (currentPage - 1) * pageSize + 1;
}

function getRangeEnd(currentPage: number, pageSize: number, totalItems: number) {
  return Math.min(currentPage * pageSize, totalItems);
}

function getVisiblePages(currentPage: number, totalPages: number, windowSize = 5) {
  const halfWindow = Math.floor(windowSize / 2);
  let start = Math.max(1, currentPage - halfWindow);
  let end = Math.min(totalPages, currentPage + halfWindow);

  if (end - start + 1 < windowSize) {
    if (start === 1) {
      end = Math.min(totalPages, start + windowSize - 1);
    } else if (end === totalPages) {
      start = Math.max(1, end - windowSize + 1);
    }
  }

  const pages = [];
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  return { start, end, pages };
}

function PaginationButton({
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`h-10 min-w-10 border px-3 text-[11px] font-bold uppercase tracking-[0.18em] transition ${
        active
          ? 'border-[#C6A15B] bg-[#C6A15B] text-noir'
          : 'border-noir/10 text-noir hover:border-[#C6A15B] hover:text-[#C6A15B]'
      } disabled:cursor-not-allowed disabled:text-noir/28 disabled:hover:border-noir/10 disabled:hover:text-noir/28`}
    >
      {children}
    </button>
  );
}

export default function AdminPagination({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const rangeStart = getRangeStart(currentPage, pageSize, totalItems);
  const rangeEnd = getRangeEnd(currentPage, pageSize, totalItems);
  const { start, end, pages } = getVisiblePages(currentPage, totalPages, 5);

  if (totalItems === 0) {
    return (
      <div className="flex flex-col gap-4 border border-noir/10 bg-white px-4 py-4 tablet:flex-row tablet:items-center tablet:justify-between tablet:px-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-noir/52">Mostrando 0-0 de 0</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 border border-noir/10 bg-white px-4 py-4 tablet:flex-row tablet:items-center tablet:justify-between tablet:px-5">
      <p className="text-[11px] uppercase tracking-[0.2em] text-noir/52">
        Mostrando {rangeStart}-{rangeEnd} de {totalItems}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <PaginationButton onClick={() => onPageChange(1)} disabled={currentPage === 1}>
          Primeira
        </PaginationButton>

        <PaginationButton onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
          Anterior
        </PaginationButton>

        {start > 1 ? (
          <>
            <PaginationButton onClick={() => onPageChange(1)}>1</PaginationButton>
            {start > 2 ? <span className="px-1 text-noir/38">...</span> : null}
          </>
        ) : null}

        {pages.map((page) => (
          <PaginationButton
            key={page}
            active={page === currentPage}
            onClick={() => onPageChange(page)}
          >
            {page}
          </PaginationButton>
        ))}

        {end < totalPages ? (
          <>
            {end < totalPages - 1 ? <span className="px-1 text-noir/38">...</span> : null}
            <PaginationButton onClick={() => onPageChange(totalPages)}>{totalPages}</PaginationButton>
          </>
        ) : null}

        <PaginationButton
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Próxima
        </PaginationButton>

        <PaginationButton onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages}>
          Última
        </PaginationButton>
      </div>
    </div>
  );
}
