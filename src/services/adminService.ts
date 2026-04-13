import type {
  ActivityLog,
  CustomerProfile,
  DashboardSummary,
  NewsletterSubscriber,
  PaginatedResult,
  Product,
  ProductInput,
  SalesByPeriodPoint,
  TopSellingProduct,
} from '@/types/domain';
import { supabase } from './apiClient';
import { activityLogger } from './activityLogger';
import { normalizeProduct, type DbProductRecord } from './catalogService';

const ADMIN_CACHE_TTL_MS = 20_000;

interface CacheEntry<T> {
  data?: T;
  expiresAt: number;
  promise?: Promise<T>;
}

interface DbProfileRecord {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  cpf: string | null;
  role: 'customer' | 'admin';
  created_at: string;
  updated_at: string;
}

interface AdminOrderRow {
  id: string;
  order_number: string;
  user_id: string;
  status: string;
  payment_status: string;
  total_amount: number | string;
  created_at: string;
  customer_snapshot: {
    fullName?: string;
    email?: string;
  } | null;
  order_items?:
    | Array<{
        product_name: string;
        quantity: number;
        size: string;
      }>
    | null;
}

interface DbNewsletterSubscriberRecord {
  id: string;
  email: string;
  full_name: string | null;
  source: string;
  created_at: string;
}

interface DbActivityLogRecord {
  id: string;
  request_kind: 'GET' | 'POST';
  category: 'navigation' | 'checkout' | 'admin' | 'profile' | 'newsletter' | 'system';
  action_name: string;
  status: 'success' | 'error';
  path: string | null;
  referrer_path: string | null;
  resource: string | null;
  message: string | null;
  duration_ms: number | null;
  session_id: string;
  visitor_id: string;
  user_id: string | null;
  customer_email: string | null;
  customer_name: string | null;
  order_id: string | null;
  ip_address: string | null;
  metadata: Record<string, unknown> | null;
  occurred_at: string;
  created_at: string;
}

interface ProductListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  status?: 'all' | 'active' | 'inactive';
  stock?: 'all' | 'in_stock' | 'out_of_stock';
  minPrice?: number | null;
  maxPrice?: number | null;
}

interface UserListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: 'all' | 'admin' | 'customer';
  registered?: 'all' | '7d' | '30d';
}

interface ActivityLogListParams {
  page?: number;
  pageSize?: number;
  requestKind?: 'all' | 'GET' | 'POST';
  status?: 'all' | 'success' | 'error';
  category?: 'all' | 'navigation' | 'checkout' | 'admin' | 'profile' | 'newsletter' | 'system';
  customerEmail?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

interface JourneyEventParams {
  customerEmail?: string;
  sessionId?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
}

function normalizeProfile(record: DbProfileRecord): CustomerProfile {
  return {
    id: record.id,
    email: record.email,
    fullName: record.full_name,
    phone: record.phone,
    cpf: record.cpf,
    role: record.role,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function normalizeActivityLog(record: DbActivityLogRecord): ActivityLog {
  return {
    id: record.id,
    requestKind: record.request_kind,
    category: record.category,
    actionName: record.action_name,
    status: record.status,
    path: record.path,
    referrerPath: record.referrer_path,
    resource: record.resource,
    message: record.message,
    durationMs: record.duration_ms,
    sessionId: record.session_id,
    visitorId: record.visitor_id,
    userId: record.user_id,
    customerEmail: record.customer_email,
    customerName: record.customer_name,
    orderId: record.order_id,
    ipAddress: record.ip_address,
    metadata: record.metadata ?? {},
    occurredAt: record.occurred_at,
    createdAt: record.created_at,
  };
}

const adminCache = new Map<string, CacheEntry<unknown>>();

async function readCached<T>(key: string, loader: () => Promise<T>, ttlMs = ADMIN_CACHE_TTL_MS): Promise<T> {
  const now = Date.now();
  const cached = adminCache.get(key) as CacheEntry<T> | undefined;

  if (cached?.data && cached.expiresAt > now) {
    return cached.data;
  }

  if (cached?.promise) {
    return cached.promise;
  }

  const promise = loader()
    .then((data) => {
      adminCache.set(key, {
        data,
        expiresAt: Date.now() + ttlMs,
      });
      return data;
    })
    .catch((error) => {
      adminCache.delete(key);
      throw error;
    });

  adminCache.set(key, {
    expiresAt: now + ttlMs,
    promise,
  });

  return promise;
}

function invalidateAdminCache(...prefixes: string[]) {
  for (const key of adminCache.keys()) {
    if (prefixes.some((prefix) => key.startsWith(prefix))) {
      adminCache.delete(key);
    }
  }
}

function withPriceFilter(query: any, minPrice?: number | null, maxPrice?: number | null) {
  let nextQuery = query;

  if (typeof minPrice === 'number' && !Number.isNaN(minPrice)) {
    nextQuery = nextQuery.gte('price', minPrice);
  }

  if (typeof maxPrice === 'number' && !Number.isNaN(maxPrice)) {
    nextQuery = nextQuery.lte('price', maxPrice);
  }

  return nextQuery;
}

export const adminService = {
  async getSummary(): Promise<DashboardSummary> {
    return readCached('summary', async () => {
      const { data, error } = await supabase.rpc('admin_dashboard_summary');

      if (error) {
        throw error;
      }

      const summary = (data?.[0] ?? data) as {
        total_sales: number;
        total_orders: number;
        average_ticket: number;
        registered_users: number;
        total_products: number;
        low_stock_products: number;
        newsletter_leads: number;
      };

      return {
        totalSales: Number(summary.total_sales ?? 0),
        totalOrders: Number(summary.total_orders ?? 0),
        averageTicket: Number(summary.average_ticket ?? 0),
        registeredUsers: Number(summary.registered_users ?? 0),
        totalProducts: Number(summary.total_products ?? 0),
        lowStockProducts: Number(summary.low_stock_products ?? 0),
        newsletterLeads: Number(summary.newsletter_leads ?? 0),
      };
    });
  },

  async getSalesByPeriod(days = 30): Promise<SalesByPeriodPoint[]> {
    return readCached(`sales:${days}`, async () => {
      const { data, error } = await supabase.rpc('admin_sales_by_period', {
        period_days: days,
      });

      if (error) {
        throw error;
      }

      return (data ?? []).map((item: { period: string; sales: number; orders: number }) => ({
        period: item.period,
        sales: Number(item.sales),
        orders: Number(item.orders),
      }));
    });
  },

  async getTopProducts(limit = 8): Promise<TopSellingProduct[]> {
    return readCached(`top-products:${limit}`, async () => {
      const { data, error } = await supabase.rpc('admin_top_products', {
        limit_count: limit,
      });

      if (error) {
        throw error;
      }

      return (data ?? []).map(
        (item: {
          product_id: string | null;
          product_name: string;
          quantity_sold: number;
          revenue: number;
        }) => ({
          productId: item.product_id,
          productName: item.product_name,
          quantitySold: Number(item.quantity_sold),
          revenue: Number(item.revenue),
        }),
      );
    });
  },

  async listOrders() {
    return readCached('orders', async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(
          'id, order_number, user_id, status, payment_status, total_amount, created_at, customer_snapshot, order_items(product_name, quantity, size)',
        )
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        throw error;
      }

      return (data as AdminOrderRow[]).map((item) => ({
        id: item.id,
        orderNumber: item.order_number,
        userId: item.user_id,
        status: item.status,
        paymentStatus: item.payment_status,
        totalAmount: Number(item.total_amount),
        createdAt: item.created_at,
        customerName: item.customer_snapshot?.fullName ?? 'Cliente',
        customerEmail: item.customer_snapshot?.email ?? '-',
        items: (item.order_items ?? []).map((orderItem) => ({
          productName: orderItem.product_name,
          quantity: Number(orderItem.quantity),
          size: orderItem.size,
        })),
      }));
    });
  },

  async listUsers(): Promise<CustomerProfile[]> {
    return readCached('users', async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, phone, cpf, role, created_at, updated_at')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        throw error;
      }

      return (data as DbProfileRecord[]).map(normalizeProfile);
    });
  },

  async listUsersPage(params: UserListParams = {}): Promise<PaginatedResult<CustomerProfile>> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 10;
    const search = params.search?.trim() ?? '';
    const role = params.role ?? 'all';
    const registered = params.registered ?? 'all';
    const cacheKey = `users-page:${JSON.stringify({ page, pageSize, search, role, registered })}`;

    return readCached(cacheKey, async () => {
      let query = supabase
        .from('profiles')
        .select('id, email, full_name, phone, cpf, role, created_at, updated_at', { count: 'exact' });

      if (search) {
        query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
      }

      if (role !== 'all') {
        query = query.eq('role', role);
      }

      if (registered === '7d') {
        query = query.gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
      }

      if (registered === '30d') {
        query = query.gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      const { data, error, count } = await query.order('created_at', { ascending: false }).range(from, to);

      if (error) {
        throw error;
      }

      return {
        items: (data as DbProfileRecord[]).map(normalizeProfile),
        total: count ?? 0,
      };
    });
  },

  async listProducts(): Promise<Product[]> {
    return readCached('products', async () => {
      const { data, error } = await supabase
        .from('products')
        .select(
          'id, slug, name, description, price, image_url, images, category, subcategory, stock, sku, active, featured, exclusive, details, sizes, created_at, updated_at',
        )
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return ((data ?? []) as DbProductRecord[]).map(normalizeProduct);
    });
  },

  async listProductsPage(params: ProductListParams = {}): Promise<PaginatedResult<Product>> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 6;
    const search = params.search?.trim() ?? '';
    const category = params.category ?? 'all';
    const status = params.status ?? 'all';
    const stock = params.stock ?? 'all';
    const minPrice = params.minPrice ?? null;
    const maxPrice = params.maxPrice ?? null;
    const cacheKey = `products-page:${JSON.stringify({
      page,
      pageSize,
      search,
      category,
      status,
      stock,
      minPrice,
      maxPrice,
    })}`;

    return readCached(cacheKey, async () => {
      let query = supabase
        .from('products')
        .select(
          'id, slug, name, description, price, image_url, images, category, subcategory, stock, sku, active, featured, exclusive, details, sizes, created_at, updated_at',
          { count: 'exact' },
        );

      if (search) {
        query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%,category.ilike.%${search}%`);
      }

      if (category !== 'all') {
        query = query.eq('category', category);
      }

      if (status === 'active') {
        query = query.eq('active', true);
      }

      if (status === 'inactive') {
        query = query.eq('active', false);
      }

      if (stock === 'in_stock') {
        query = query.gt('stock', 0);
      }

      if (stock === 'out_of_stock') {
        query = query.lte('stock', 0);
      }

      query = withPriceFilter(query, minPrice, maxPrice);

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      const { data, error, count } = await query.order('created_at', { ascending: false }).range(from, to);

      if (error) {
        throw error;
      }

      return {
        items: ((data ?? []) as DbProductRecord[]).map(normalizeProduct),
        total: count ?? 0,
      };
    });
  },

  async createProduct(input: ProductInput): Promise<Product> {
    return activityLogger.trackPostOperation(
      {
        category: 'admin',
        actionName: 'create_product',
        resource: 'products',
        path: '/admin/produtos/novo',
        metadata: {
          sku: input.sku,
          category: input.category,
          stock: input.stock,
        },
      },
      async () => {
        const { data, error } = await supabase
          .from('products')
          .insert({
            slug: input.slug,
            name: input.name,
            description: input.description,
            price: input.price,
            image_url: input.imageUrl,
            images: input.images,
            category: input.category,
            subcategory: input.subcategory,
            stock: input.stock,
            sku: input.sku,
            active: input.active,
            featured: input.featured,
            exclusive: input.exclusive,
            details: input.details,
            sizes: input.sizes,
          })
          .select(
            'id, slug, name, description, price, image_url, images, category, subcategory, stock, sku, active, featured, exclusive, details, sizes, created_at, updated_at',
          )
          .single();

        if (error) {
          throw error;
        }

        invalidateAdminCache('products', 'summary', 'top-products');
        return normalizeProduct(data as DbProductRecord);
      },
    );
  },

  async updateProduct(input: ProductInput): Promise<Product> {
    if (!input.id) {
      throw new Error('ID do produto é obrigatório para edição.');
    }

    return activityLogger.trackPostOperation(
      {
        category: 'admin',
        actionName: 'update_product',
        resource: 'products',
        path: `/admin/produtos/${input.id}/editar`,
        metadata: {
          productId: input.id,
          sku: input.sku,
          stock: input.stock,
        },
      },
      async () => {
        const { data, error } = await supabase
          .from('products')
          .update({
            slug: input.slug,
            name: input.name,
            description: input.description,
            price: input.price,
            image_url: input.imageUrl,
            images: input.images,
            category: input.category,
            subcategory: input.subcategory,
            stock: input.stock,
            sku: input.sku,
            active: input.active,
            featured: input.featured,
            exclusive: input.exclusive,
            details: input.details,
            sizes: input.sizes,
          })
          .eq('id', input.id)
          .select(
            'id, slug, name, description, price, image_url, images, category, subcategory, stock, sku, active, featured, exclusive, details, sizes, created_at, updated_at',
          )
          .single();

        if (error) {
          throw error;
        }

        invalidateAdminCache('products', 'summary', 'top-products');
        return normalizeProduct(data as DbProductRecord);
      },
    );
  },

  async deleteProduct(productId: string): Promise<void> {
    return activityLogger.trackPostOperation(
      {
        category: 'admin',
        actionName: 'delete_product',
        resource: 'products',
        path: '/admin/produtos',
        metadata: {
          productId,
        },
      },
      async () => {
        const { error } = await supabase.from('products').delete().eq('id', productId);

        if (error) {
          throw error;
        }

        invalidateAdminCache('products', 'summary', 'top-products');
      },
    );
  },

  async listNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    return readCached('newsletter', async () => {
      const { data, error } = await supabase
        .from('newsletter_subscribers')
        .select('id, email, full_name, source, created_at')
        .order('created_at', { ascending: false })
        .limit(200);

      if (error) {
        throw error;
      }

      return ((data ?? []) as DbNewsletterSubscriberRecord[]).map((item) => ({
        id: item.id,
        email: item.email,
        fullName: item.full_name,
        source: item.source,
        createdAt: item.created_at,
      }));
    });
  },

  async listActivityLogsPage(params: ActivityLogListParams = {}): Promise<PaginatedResult<ActivityLog>> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;
    const requestKind = params.requestKind ?? 'all';
    const status = params.status ?? 'all';
    const category = params.category ?? 'all';
    const customerEmail = params.customerEmail?.trim() ?? '';
    const search = params.search?.trim() ?? '';
    const dateFrom = params.dateFrom ?? '';
    const dateTo = params.dateTo ?? '';
    const cacheKey = `activity-logs:${JSON.stringify({
      page,
      pageSize,
      requestKind,
      status,
      category,
      customerEmail,
      search,
      dateFrom,
      dateTo,
    })}`;

    return readCached(cacheKey, async () => {
      let query = supabase
        .from('activity_logs')
        .select(
          'id, request_kind, category, action_name, status, path, referrer_path, resource, message, duration_ms, session_id, visitor_id, user_id, customer_email, customer_name, order_id, ip_address, metadata, occurred_at, created_at',
          { count: 'exact' },
        );

      if (requestKind !== 'all') {
        query = query.eq('request_kind', requestKind);
      }

      if (status !== 'all') {
        query = query.eq('status', status);
      }

      if (category !== 'all') {
        query = query.eq('category', category);
      }

      if (customerEmail) {
        query = query.ilike('customer_email', `%${customerEmail}%`);
      }

      if (dateFrom) {
        query = query.gte('occurred_at', new Date(`${dateFrom}T00:00:00`).toISOString());
      }

      if (dateTo) {
        query = query.lte('occurred_at', new Date(`${dateTo}T23:59:59`).toISOString());
      }

      if (search) {
        query = query.or(
          `action_name.ilike.%${search}%,path.ilike.%${search}%,resource.ilike.%${search}%,message.ilike.%${search}%,session_id.ilike.%${search}%`,
        );
      }

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      const { data, error, count } = await query.order('occurred_at', { ascending: false }).range(from, to);

      if (error) {
        throw error;
      }

      return {
        items: ((data ?? []) as DbActivityLogRecord[]).map(normalizeActivityLog),
        total: count ?? 0,
      };
    });
  },

  async listJourneyEvents(params: JourneyEventParams = {}): Promise<ActivityLog[]> {
    const customerEmail = params.customerEmail?.trim() ?? '';
    const sessionId = params.sessionId?.trim() ?? '';
    const dateFrom = params.dateFrom ?? '';
    const dateTo = params.dateTo ?? '';
    const limit = params.limit ?? 500;
    const cacheKey = `journey-events:${JSON.stringify({ customerEmail, sessionId, dateFrom, dateTo, limit })}`;

    return readCached(cacheKey, async () => {
      let query = supabase
        .from('activity_logs')
        .select(
          'id, request_kind, category, action_name, status, path, referrer_path, resource, message, duration_ms, session_id, visitor_id, user_id, customer_email, customer_name, order_id, ip_address, metadata, occurred_at, created_at',
        )
        .eq('request_kind', 'GET')
        .eq('category', 'navigation')
        .order('occurred_at', { ascending: true })
        .limit(limit);

      if (customerEmail) {
        query = query.ilike('customer_email', `%${customerEmail}%`);
      }

      if (sessionId) {
        query = query.eq('session_id', sessionId);
      }

      if (dateFrom) {
        query = query.gte('occurred_at', new Date(`${dateFrom}T00:00:00`).toISOString());
      }

      if (dateTo) {
        query = query.lte('occurred_at', new Date(`${dateTo}T23:59:59`).toISOString());
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      return ((data ?? []) as DbActivityLogRecord[]).map(normalizeActivityLog);
    });
  },
};
