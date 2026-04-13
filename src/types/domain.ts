export type ProductGender = 'Homem' | 'Mulher';
export type ProductSubcategory = string;
export type ProfileRole = 'customer' | 'admin';
export type OrderStatus = 'draft' | 'pending_payment' | 'paid' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type ActivityLogRequestKind = 'GET' | 'POST';
export type ActivityLogStatus = 'success' | 'error';
export type ActivityLogCategory = 'navigation' | 'checkout' | 'admin' | 'profile' | 'newsletter' | 'system';

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  images: string[];
  category: ProductGender;
  gender: ProductGender;
  subcategory: ProductSubcategory;
  stock: number;
  sku: string;
  active: boolean;
  featured: boolean;
  exclusive: boolean;
  isNew: boolean;
  details: string[];
  sizes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  id?: string;
  slug?: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  images: string[];
  category: ProductGender;
  subcategory: ProductSubcategory;
  stock: number;
  sku: string;
  active: boolean;
  featured: boolean;
  exclusive: boolean;
  details: string[];
  sizes: string[];
}

export interface Category {
  id: string;
  label: ProductGender;
  slug: string;
  subcategories: ProductSubcategory[];
}

export interface Credentials {
  email: string;
  senha: string;
}

export interface RegisterPayload extends Credentials {
  nome: string;
}

export interface CustomerProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  cpf: string | null;
  role: ProfileRole;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  recipient: string;
  street: string;
  number: string;
  complement: string;
  observation?: string;
  district: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface CheckoutFormValues {
  fullName: string;
  email: string;
  cpf: string;
  phone: string;
  street: string;
  number: string;
  complement: string;
  observation: string;
  district: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  sku: string;
  name: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
}

export interface CatalogFilters {
  gender: 'Todos' | ProductGender;
  subcategory: 'Todas' | ProductSubcategory;
  priceRange: [number, number];
  name: string;
  sort: 'featured' | 'price-asc' | 'price-desc' | 'name';
}

export interface ToastMessage {
  title: string;
  description: string;
  position?: 'bottom' | 'center';
}

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string | null;
  productName: string;
  productSlug: string;
  productImageUrl: string;
  sku: string;
  size: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shippingAmount: number;
  totalAmount: number;
  currency: string;
  stripeCheckoutSessionId: string | null;
  stripePaymentIntentId: string | null;
  customerSnapshot: {
    fullName: string;
    email: string;
    cpf: string;
    phone: string;
  };
  shippingAddress: Address;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  items: OrderItem[];
}

export interface CheckoutSessionResponse {
  orderId: string;
  orderNumber: string;
  checkoutSessionId: string;
  checkoutUrl: string;
}

export interface DashboardSummary {
  totalSales: number;
  totalOrders: number;
  averageTicket: number;
  registeredUsers: number;
  totalProducts: number;
  lowStockProducts: number;
  newsletterLeads: number;
}

export interface SalesByPeriodPoint {
  period: string;
  sales: number;
  orders: number;
}

export interface TopSellingProduct {
  productId: string | null;
  productName: string;
  quantitySold: number;
  revenue: number;
}

export interface ContactFaqEntry {
  id: string;
  title: string;
  keywords: string[];
  response: string;
  sortOrder: number;
}

export interface ContactChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  createdAt: string;
}

export interface StoreLocation {
  id: string;
  name: string;
  city: string;
  state: string;
  postalCode: string;
  address: string;
  phone: string;
  hours: string;
  latitude: number;
  longitude: number;
  type: 'Flagship' | 'Boutique' | 'Salon';
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  fullName: string | null;
  source: string;
  createdAt: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
}

export interface ActivityLog {
  id: string;
  requestKind: ActivityLogRequestKind;
  category: ActivityLogCategory;
  actionName: string;
  status: ActivityLogStatus;
  path: string | null;
  referrerPath: string | null;
  resource: string | null;
  message: string | null;
  durationMs: number | null;
  sessionId: string;
  visitorId: string;
  userId: string | null;
  customerEmail: string | null;
  customerName: string | null;
  orderId: string | null;
  ipAddress?: string | null;
  metadata: Record<string, unknown>;
  occurredAt: string;
  createdAt: string;
}
