import type {
  CartItem,
  CatalogFilters,
  Category,
  Credentials,
  CustomerProfile,
  Product,
  RegisterPayload,
  ToastMessage,
} from './domain';

export interface CatalogStore {
  products: Product[];
  categories: Category[];
  searchQuery: string;
  filters: CatalogFilters;
  currentPage: number;
  pageSize: number;
  isHydrating: boolean;
  hydrateCatalog: (products: Product[], categories: Category[]) => void;
  setSearchQuery: (searchQuery: string) => void;
  setFilter: <K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) => void;
  resetFilters: () => void;
  setCurrentPage: (currentPage: number) => void;
  nextPage: () => void;
}

export interface AuthStore {
  userId: string | null;
  profile: CustomerProfile | null;
  loading: boolean;
  initialized: boolean;
  signIn: (credentials: Credentials) => Promise<void>;
  signUp: (payload: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  addItem: (product: Product, quantity?: number, size?: string) => void;
  removeItem: (productId: string, size: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  getSubtotal: () => number;
}

export interface UIStore {
  favorites: string[];
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  quickAuthOpen: boolean;
  quickAuthRedirectTo: string;
  quickPasswordNoticeOpen: boolean;
  cookiesAccepted: boolean;
  toast: ToastMessage | null;
  hydrated: boolean;
  toggleFavorite: (productId: string) => void;
  setMobileMenuOpen: (mobileMenuOpen: boolean) => void;
  setSearchOpen: (searchOpen: boolean) => void;
  openQuickAuth: (redirectTo?: string) => void;
  closeQuickAuth: () => void;
  openQuickPasswordNotice: () => void;
  closeQuickPasswordNotice: () => void;
  acceptCookies: () => void;
  showToast: (toast: ToastMessage) => void;
  clearToast: () => void;
  setHydrated: (hydrated: boolean) => void;
}
