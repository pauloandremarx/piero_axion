import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '@/services/adminService';
import type { Product, ProductGender, ProductInput, ProductSubcategory } from '@/types/domain';

interface ProductFormState {
  id: string | null;
  name: string;
  slug: string;
  description: string;
  price: string;
  imageUrl: string;
  category: ProductGender;
  subcategory: ProductSubcategory;
  stock: string;
  sku: string;
  active: boolean;
  featured: boolean;
  exclusive: boolean;
  detailsText: string;
  sizesText: string;
}

interface AdminProductFormProps {
  initialProduct?: Product | null;
  mode: 'create' | 'edit';
}

const categoryOptions: ProductGender[] = ['Homem', 'Mulher'];
const subcategoryOptions: ProductSubcategory[] = ['Camisa', 'Vestido', 'Chapéu'];
const CUSTOM_SUBCATEGORY_STORAGE_KEY = 'piero-axiom-admin-custom-subcategories';

const createEmptyProductForm = (): ProductFormState => ({
  id: null,
  name: '',
  slug: '',
  description: '',
  price: '',
  imageUrl: '',
  category: 'Homem',
  subcategory: 'Camisa',
  stock: '0',
  sku: '',
  active: true,
  featured: false,
  exclusive: false,
  detailsText: '',
  sizesText: 'P, M, G',
});

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function productToForm(product: Product): ProductFormState {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: String(product.price),
    imageUrl: product.imageUrl,
    category: product.category,
    subcategory: product.subcategory,
    stock: String(product.stock),
    sku: product.sku,
    active: product.active,
    featured: product.featured,
    exclusive: product.exclusive,
    detailsText: product.details.join(', '),
    sizesText: product.sizes.join(', '),
  };
}

function formToProductInput(form: ProductFormState): ProductInput {
  return {
    id: form.id ?? undefined,
    name: form.name.trim(),
    slug: form.slug.trim() || slugify(form.name),
    description: form.description.trim(),
    price: Number(form.price),
    imageUrl: form.imageUrl.trim(),
    images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
    category: form.category,
    subcategory: form.subcategory,
    stock: Number(form.stock),
    sku: form.sku.trim().toUpperCase(),
    active: form.active,
    featured: form.featured,
    exclusive: form.exclusive,
    details: form.detailsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
    sizes: form.sizesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  };
}

function readCustomSubcategories() {
  if (typeof window === 'undefined') {
    return [] as ProductSubcategory[];
  }

  try {
    const raw = window.localStorage.getItem(CUSTOM_SUBCATEGORY_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return parsed
      .map((item) => item.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function persistCustomSubcategories(values: ProductSubcategory[]) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(CUSTOM_SUBCATEGORY_STORAGE_KEY, JSON.stringify(values));
}

function FieldLabel({ children }: { children: string }) {
  return (
    <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-noir/58">
      {children}
    </label>
  );
}

export default function AdminProductForm({ initialProduct, mode }: AdminProductFormProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState<ProductFormState>(createEmptyProductForm());
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [customSubcategories, setCustomSubcategories] = useState<ProductSubcategory[]>([]);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    setCustomSubcategories(readCustomSubcategories());
  }, []);

  useEffect(() => {
    if (initialProduct) {
      setForm(productToForm(initialProduct));
      return;
    }

    setForm(createEmptyProductForm());
  }, [initialProduct]);

  const availableSubcategories = useMemo(
    () => Array.from(new Set([...subcategoryOptions, ...customSubcategories, form.subcategory])),
    [customSubcategories, form.subcategory],
  );

  const saveCustomSubcategory = () => {
    const normalizedName = newCategoryName.trim();

    if (!normalizedName) {
      setFeedback('Informe o nome da categoria antes de adicionar.');
      return;
    }

    const nextSubcategories = Array.from(new Set([...customSubcategories, normalizedName]));
    setCustomSubcategories(nextSubcategories);
    persistCustomSubcategories(nextSubcategories);
    setForm((current) => ({ ...current, subcategory: normalizedName }));
    setNewCategoryName('');
    setCategoryModalOpen(false);
    setFeedback(`Categoria "${normalizedName}" adicionada ao formulário.`);
  };

  return (
    <div className="border border-noir/10 bg-white p-6 tablet:p-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
            {mode === 'create' ? 'Novo produto' : 'Editar produto'}
          </p>
          <h2 className="mt-3 font-display text-4xl">
            {mode === 'create' ? 'Cadastro de produto' : 'Edição de produto'}
          </h2>
        </div>
      </div>

      <form
        className="mt-8 grid gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setSubmitting(true);
          setFeedback('');

          try {
            const payload = formToProductInput(form);

            if (!payload.name || !payload.slug || !payload.imageUrl || !payload.sku) {
              throw new Error('Preencha nome, slug, imagem e SKU.');
            }

            if (mode === 'edit') {
              await adminService.updateProduct(payload);
              setFeedback('Produto atualizado com sucesso.');
              navigate('/admin/produtos');
              return;
            }

            await adminService.createProduct(payload);
            setFeedback('Produto criado com sucesso.');
            setForm(createEmptyProductForm());
            navigate('/admin/produtos');
          } catch (error) {
            setFeedback(error instanceof Error ? error.message : 'Falha ao salvar produto.');
          } finally {
            setSubmitting(false);
          }
        }}
      >
        <div className="grid gap-4 tablet:grid-cols-2">
          <div>
            <FieldLabel>Nome</FieldLabel>
            <input
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                  slug: current.id ? current.slug : slugify(event.target.value),
                }))
              }
              placeholder="Nome do produto"
              className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
            />
          </div>
          <div>
            <FieldLabel>Slug</FieldLabel>
            <input
              value={form.slug}
              onChange={(event) =>
                setForm((current) => ({ ...current, slug: slugify(event.target.value) }))
              }
              placeholder="slug-do-produto"
              className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
            />
          </div>
          <div>
            <FieldLabel>Preço</FieldLabel>
            <input
              value={form.price}
              onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              placeholder="0,00"
              className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
            />
          </div>
          <div>
            <FieldLabel>Estoque</FieldLabel>
            <input
              value={form.stock}
              onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))}
              placeholder="0"
              className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
            />
          </div>
          <div>
            <FieldLabel>Categoria principal</FieldLabel>
            <select
              value={form.category}
              onChange={(event) =>
                setForm((current) => ({ ...current, category: event.target.value as ProductGender }))
              }
              className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
            >
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <FieldLabel>Categoria do produto</FieldLabel>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(true)}
                className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C6A15B] transition hover:text-noir"
              >
                Adicionar categoria
              </button>
            </div>
            <select
              value={form.subcategory}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  subcategory: event.target.value as ProductSubcategory,
                }))
              }
              className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
            >
              {availableSubcategories.map((subcategory) => (
                <option key={subcategory} value={subcategory}>
                  {subcategory}
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel>SKU</FieldLabel>
            <input
              value={form.sku}
              onChange={(event) =>
                setForm((current) => ({ ...current, sku: event.target.value.toUpperCase() }))
              }
              placeholder="SKU-001"
              className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
            />
          </div>
          <div>
            <FieldLabel>URL da imagem</FieldLabel>
            <input
              value={form.imageUrl}
              onChange={(event) => setForm((current) => ({ ...current, imageUrl: event.target.value }))}
              placeholder="https://..."
              className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
            />
            <div className="mt-3 border border-noir/10 bg-[#F7F4EF] p-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-noir/42">Thumbnail</p>
              {form.imageUrl.trim() ? (
                <div className="mt-3 flex items-center gap-4">
                  <img
                    src={form.imageUrl}
                    alt={form.name ? `Preview de ${form.name}` : 'Preview da imagem do produto'}
                    className="h-20 w-20 border border-noir/10 object-cover bg-white"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                      const nextElement = event.currentTarget.nextElementSibling as HTMLElement | null;
                      if (nextElement) {
                        nextElement.style.display = 'block';
                      }
                    }}
                    onLoad={(event) => {
                      event.currentTarget.style.display = 'block';
                      const nextElement = event.currentTarget.nextElementSibling as HTMLElement | null;
                      if (nextElement) {
                        nextElement.style.display = 'none';
                      }
                    }}
                  />
                  <p
                    className="hidden text-xs leading-6 text-noir/56"
                  >
                    Nao foi possivel carregar a imagem desta URL.
                  </p>
                  <div className="min-w-0 text-xs text-noir/56">
                    <p className="font-semibold text-noir/72">Preview da capa</p>
                    <p className="mt-1 break-all">{form.imageUrl}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs leading-6 text-noir/56">
                  Informe uma URL de imagem para ver a thumbnail aqui.
                </p>
              )}
            </div>
          </div>
        </div>

        <div>
          <FieldLabel>Descrição</FieldLabel>
          <textarea
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            placeholder="Descrição completa do produto"
            className="min-h-[110px] w-full border border-noir/10 bg-white p-4 text-sm"
          />
        </div>

        <div className="grid gap-4 tablet:grid-cols-2">
          <div>
            <FieldLabel>Detalhes</FieldLabel>
            <textarea
              value={form.detailsText}
              onChange={(event) => setForm((current) => ({ ...current, detailsText: event.target.value }))}
              placeholder="Detalhes separados por vírgula"
              className="min-h-[96px] w-full border border-noir/10 bg-white p-4 text-sm"
            />
          </div>
          <div>
            <FieldLabel>Tamanhos</FieldLabel>
            <textarea
              value={form.sizesText}
              onChange={(event) => setForm((current) => ({ ...current, sizesText: event.target.value }))}
              placeholder="Tamanhos separados por vírgula"
              className="min-h-[96px] w-full border border-noir/10 bg-white p-4 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.16em] text-noir/55">
          {[
            ['Ativo', 'active'],
            ['Destaque', 'featured'],
            ['Exclusivo', 'exclusive'],
          ].map(([label, key]) => (
            <label key={key} className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form[key as 'active' | 'featured' | 'exclusive']}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    [key]: event.target.checked,
                  }))
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="h-12 bg-noir px-6 text-[11px] font-bold uppercase tracking-[0.22em] text-ivory"
          >
            {submitting ? 'Salvando...' : mode === 'create' ? 'Cadastrar produto' : 'Atualizar produto'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/produtos')}
            className="h-12 border border-noir/10 px-6 text-[11px] font-bold uppercase tracking-[0.22em] text-noir"
          >
            Cancelar
          </button>
        </div>

        {feedback ? <p className="text-sm text-tobacco">{feedback}</p> : null}
      </form>

      {categoryModalOpen ? (
        <div className="fixed inset-0 z-[160] flex items-center justify-center bg-black/45 px-4">
          <div className="w-full max-w-md border border-noir/10 bg-white p-6 shadow-[0_30px_80px_rgba(0,0,0,0.18)]">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">Nova categoria</p>
            <h3 className="mt-3 font-display text-3xl">Adicionar ao seletor</h3>
            <p className="mt-4 text-sm leading-7 text-noir/62">
              A categoria principal continua fixa em Homem ou Mulher. Aqui você adiciona uma nova categoria de produto
              para a lista do formulário.
            </p>

            <div className="mt-6">
              <FieldLabel>Nome da categoria</FieldLabel>
              <input
                autoFocus
                value={newCategoryName}
                onChange={(event) => setNewCategoryName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    saveCustomSubcategory();
                  }
                }}
                placeholder="Ex.: Calça, Blazer, Jaqueta"
                className="h-12 w-full border border-noir/10 bg-white px-4 text-sm"
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={saveCustomSubcategory}
                className="h-12 bg-noir px-6 text-[11px] font-bold uppercase tracking-[0.22em] text-ivory"
              >
                Adicionar
              </button>
              <button
                type="button"
                onClick={() => {
                  setCategoryModalOpen(false);
                  setNewCategoryName('');
                }}
                className="h-12 border border-noir/10 px-6 text-[11px] font-bold uppercase tracking-[0.22em] text-noir"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
