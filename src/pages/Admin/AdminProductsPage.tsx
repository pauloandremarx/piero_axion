import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminPagination from '@/components/admin/AdminPagination';
import AdminSummaryCards from '@/components/admin/AdminSummaryCards';
import { AdminCardsGridSkeleton } from '@/components/admin/AdminSkeletons';
import FallbackImage from '@/components/globais/FallbackImage';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { adminService } from '@/services/adminService';
import { formatCurrency } from '@/utils/formatCurrency';
import type { Product } from '@/types/domain';

type ProductStatusFilter = 'all' | 'active' | 'inactive';
type ProductStockFilter = 'all' | 'in_stock' | 'out_of_stock';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | 'Homem' | 'Mulher'>('all');
  const [status, setStatus] = useState<ProductStatusFilter>('all');
  const [stock, setStock] = useState<ProductStockFilter>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const pageSize = 6;
  const debouncedSearch = useDebouncedValue(search, 300);

  async function loadProducts() {
    setLoading(true);

    try {
      const data = await adminService.listProductsPage({
        page: currentPage,
        pageSize,
        search: debouncedSearch,
        category,
        status,
        stock,
        minPrice: minPrice ? Number(minPrice) : null,
        maxPrice: maxPrice ? Number(maxPrice) : null,
      });

      setProducts(data.items);
      setTotalProducts(data.total);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, [currentPage, debouncedSearch, category, status, stock, minPrice, maxPrice]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, category, status, stock, minPrice, maxPrice]);

  const summaryItems = useMemo(
    () => [
      { label: 'Total filtrado', value: String(totalProducts) },
      { label: 'Produtos ativos', value: String(products.filter((product) => product.active).length) },
      { label: 'Sem estoque', value: String(products.filter((product) => product.stock <= 0).length) },
      { label: 'Em destaque', value: String(products.filter((product) => product.featured).length) },
    ],
    [products, totalProducts],
  );

  const hasFilters =
    search.trim() !== '' || category !== 'all' || status !== 'all' || stock !== 'all' || minPrice !== '' || maxPrice !== '';

  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-4 border border-noir/10 bg-white p-6 tablet:flex-row tablet:items-end tablet:justify-between tablet:p-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
            Catálogo administrativo
          </p>
          <h2 className="mt-3 font-display text-4xl">Produtos cadastrados</h2>
        </div>
        <Link
          to="/admin/produtos/novo"
          className="inline-flex h-12 items-center justify-center bg-noir px-6 text-[11px] font-bold uppercase tracking-[0.22em] text-ivory"
        >
          Novo produto
        </Link>
      </div>

      <div className="grid gap-4 border border-noir/10 bg-white p-5 tablet:grid-cols-2 desktop:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,0.7fr))]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nome, categoria ou SKU"
          className="h-11 min-w-0 border border-noir/10 bg-[#F5F5F5] px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as 'all' | 'Homem' | 'Mulher')}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        >
          <option value="all">Todas categorias</option>
          <option value="Homem">Homem</option>
          <option value="Mulher">Mulher</option>
        </select>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as ProductStatusFilter)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        >
          <option value="all">Todos status</option>
          <option value="active">Ativos</option>
          <option value="inactive">Inativos</option>
        </select>
        <select
          value={stock}
          onChange={(event) => setStock(event.target.value as ProductStockFilter)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        >
          <option value="all">Todo estoque</option>
          <option value="in_stock">Com estoque</option>
          <option value="out_of_stock">Sem estoque</option>
        </select>
        <input
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
          inputMode="decimal"
          placeholder="Preço mín."
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <div className="flex gap-3">
          <input
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            inputMode="decimal"
            placeholder="Preço máx."
            className="h-11 min-w-0 flex-1 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
          />
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('all');
              setStatus('all');
              setStock('all');
              setMinPrice('');
              setMaxPrice('');
            }}
            className="h-11 border border-noir/10 px-4 text-[11px] font-bold uppercase tracking-[0.18em] text-noir transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
          >
            Limpar
          </button>
        </div>
      </div>

      {feedback ? <p className="text-sm text-tobacco">{feedback}</p> : null}
      {loading ? <AdminCardsGridSkeleton /> : null}
      {!loading ? <AdminSummaryCards items={summaryItems} /> : null}

      {!loading && products.length === 0 ? (
        <div className="border border-noir/10 bg-white p-8 text-sm text-noir/55">
          Nenhum produto encontrado com os filtros atuais.
        </div>
      ) : null}

      {!loading && products.length > 0 ? (
        <div className="grid gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="min-w-0 border border-noir/10 bg-white">
              <FallbackImage
                src={product.imageUrl}
                alt={product.name}
                fallbackLabel={`Piero Axiom ${product.gender} ${product.subcategory} ${product.name}`}
                className="h-[320px] w-full object-cover"
              />
              <div className="grid gap-4 p-5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
                    {product.category} · {product.subcategory}
                  </p>
                  <h3 className="mt-3 break-words font-display text-3xl leading-tight">{product.name}</h3>
                  <p className="mt-3 text-sm text-noir/58">{formatCurrency(product.price)}</p>
                </div>

                <div className="grid gap-2 text-xs uppercase tracking-[0.18em] text-noir/52">
                  <p className="break-all">SKU {product.sku}</p>
                  <p>Estoque {product.stock}</p>
                  <p>Status {product.active ? 'Ativo' : 'Inativo'}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to={`/admin/produtos/${product.id}/editar`}
                    className="inline-flex h-11 items-center justify-center border border-noir/10 text-[11px] font-bold uppercase tracking-[0.22em] text-noir"
                  >
                    Editar
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await adminService.deleteProduct(product.id);
                        setFeedback('Produto removido com sucesso.');
                        await loadProducts();
                      } catch (error) {
                        setFeedback(error instanceof Error ? error.message : 'Falha ao excluir produto.');
                      }
                    }}
                    className="h-11 border border-noir/10 text-[11px] font-bold uppercase tracking-[0.22em] text-red-700"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {!loading ? (
        <AdminPagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalProducts}
          onPageChange={setCurrentPage}
        />
      ) : null}

      {hasFilters && !loading ? (
        <p className="text-[11px] uppercase tracking-[0.18em] text-noir/42">Filtros aplicados.</p>
      ) : null}
    </div>
  );
}
