import { categories as fallbackCategories } from '@/data/categories';
import { products as fallbackProducts } from '@/data/products';
import type { Category, PaginatedResult, Product, ProductGender, ProductSubcategory } from '@/types/domain';
import { supabase } from './apiClient';

export interface DbProductRecord {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number | string;
  image_url: string | null;
  images: string[] | null;
  category: ProductGender;
  subcategory: ProductSubcategory;
  stock: number | null;
  sku: string | null;
  active: boolean | null;
  featured: boolean | null;
  exclusive: boolean | null;
  details: string[] | null;
  sizes: string[] | null;
  created_at: string;
  updated_at: string;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

interface StorefrontProductListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  gender?: 'Todos' | ProductGender;
  subcategory?: 'Todas' | ProductSubcategory;
  stock?: 'all' | 'in_stock' | 'out_of_stock';
  minPrice?: number | null;
  maxPrice?: number | null;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'name';
}

export function normalizeProduct(record: DbProductRecord): Product {
  const images = record.images?.length
    ? record.images
    : record.image_url
      ? [record.image_url]
      : fallbackProducts[0].images;

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    description: record.description ?? '',
    price: Number(record.price),
    imageUrl: record.image_url ?? images[0],
    images,
    category: record.category,
    gender: record.category,
    subcategory: record.subcategory,
    stock: record.stock ?? 0,
    sku: record.sku ?? record.slug.toUpperCase(),
    active: record.active ?? true,
    featured: record.featured ?? false,
    exclusive: record.exclusive ?? false,
    isNew: Date.now() - new Date(record.created_at).getTime() <= 45 * DAY_IN_MS,
    details: record.details ?? [],
    sizes: record.sizes?.length ? record.sizes : ['Único'],
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function groupCategories(products: Product[]): Category[] {
  return fallbackCategories.map((category) => ({
    ...category,
    subcategories: Array.from(
      new Set(
        products
          .filter((product) => product.category === category.label)
          .map((product) => product.subcategory),
      ),
    ) as ProductSubcategory[],
  }));
}

export const catalogService = {
  async getProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select(
        'id, slug, name, description, price, image_url, images, category, subcategory, stock, sku, active, featured, exclusive, details, sizes, created_at, updated_at',
      )
      .eq('active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar produtos:', error);
      return fallbackProducts;
    }

    return (data as DbProductRecord[]).map(normalizeProduct);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const { data, error } = await supabase
      .from('products')
      .select(
        'id, slug, name, description, price, image_url, images, category, subcategory, stock, sku, active, featured, exclusive, details, sizes, created_at, updated_at',
      )
      .eq('slug', slug)
      .eq('active', true)
      .maybeSingle();

    if (error || !data) {
      console.error(`Erro ao buscar produto ${slug}:`, error);
      return fallbackProducts.find((product) => product.slug === slug) ?? null;
    }

    return normalizeProduct(data as DbProductRecord);
  },

  async getCategories(products?: Product[]): Promise<Category[]> {
    if (products?.length) {
      return groupCategories(products);
    }

    const catalog = await this.getProducts();
    return groupCategories(catalog);
  },

  async getCatalog(): Promise<{ products: Product[]; categories: Category[] }> {
    const products = await this.getProducts();
    const categories = await this.getCategories(products);

    return { products, categories };
  },

  async listStorefrontProductsPage(
    params: StorefrontProductListParams = {},
  ): Promise<PaginatedResult<Product>> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 8;
    const search = params.search?.trim() ?? '';
    const gender = params.gender ?? 'Todos';
    const subcategory = params.subcategory ?? 'Todas';
    const stock = params.stock ?? 'all';
    const minPrice = params.minPrice ?? null;
    const maxPrice = params.maxPrice ?? null;
    const sort = params.sort ?? 'featured';

    let query = supabase
      .from('products')
      .select(
        'id, slug, name, description, price, image_url, images, category, subcategory, stock, sku, active, featured, exclusive, details, sizes, created_at, updated_at',
        { count: 'exact' },
      )
      .eq('active', true);

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    if (gender !== 'Todos') {
      query = query.eq('category', gender);
    }

    if (subcategory !== 'Todas') {
      query = query.eq('subcategory', subcategory);
    }

    if (stock === 'in_stock') {
      query = query.gt('stock', 0);
    }

    if (stock === 'out_of_stock') {
      query = query.lte('stock', 0);
    }

    if (typeof minPrice === 'number' && !Number.isNaN(minPrice)) {
      query = query.gte('price', minPrice);
    }

    if (typeof maxPrice === 'number' && !Number.isNaN(maxPrice)) {
      query = query.lte('price', maxPrice);
    }

    if (sort === 'price-asc') {
      query = query.order('price', { ascending: true });
    } else if (sort === 'price-desc') {
      query = query.order('price', { ascending: false });
    } else if (sort === 'name') {
      query = query.order('name', { ascending: true });
    } else {
      query = query
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false });
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    const { data, error, count } = await query.range(from, to);

    if (error) {
      throw error;
    }

    return {
      items: ((data ?? []) as DbProductRecord[]).map(normalizeProduct),
      total: count ?? 0,
    };
  },
};
