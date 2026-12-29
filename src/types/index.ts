export type UserRole = 'customer' | 'store_manager' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  storeId?: string | null;
  storeName?: string | null;
  phone?: string;
  address?: string;
  isActive: boolean;
  createdAt?: string | null;
}

export interface StoreInfo {
  _id: string;
  name: string;
  slug?: string;
  location: string;
  description?: string;
  logoUrl?: string;
  isActive?: boolean;
  productCount?: number;
}

export interface CategoryInfo {
  _id?: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  productCount: number;
}

export interface Product {
  _id: string;
  storeId: string;
  storeName: string;
  category: string;
  name: string;
  description: string;
  imageUrl: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  discountPercent: number;
  stock: number;
  availability: 'In Stock' | 'Low Stock' | 'Out of Stock';
  isFeatured?: boolean;
  isActive?: boolean;
  createdAt?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CartItem {
  productId: string;
  storeId: string;
  storeName: string;
  name: string;
  category: string;
  imageUrl: string;
  unit: string;
  regularPrice: number;
  price: number;
  discountPrice: number | null;
  stock: number;
  qty: number;
  lineTotal: number;
}

export interface CartState {
  items: CartItem[];
  totalQuantity: number;
  regularSubtotal?: number;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  freeDeliveryThreshold?: number;
  totalAmount: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  imageUrl: string;
  unit: string;
  regularPrice: number;
  price: number;
  qty: number;
  lineTotal: number;
}

export interface OrderRecord {
  _id: string;
  orderNumber: string;
  checkoutGroupId?: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  storeId: string;
  storeName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  totalAmount: number;
  deliveryInfo: {
    name: string;
    phone: string;
    address: string;
  };
  paymentMethod: 'cod' | 'stripe' | 'sslcommerz';
  paymentStatus: 'Unpaid' | 'Paid' | 'Failed';
  transactionId?: string | null;
  orderStatus:
    | 'Pending'
    | 'Confirmed'
    | 'Processing'
    | 'Ready for Delivery'
    | 'Out for Delivery'
    | 'Delivered'
    | 'Cancelled';
  createdAt: string;
}

export interface TransactionRecord {
  _id: string;
  transactionId: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  storeName?: string;
  amount: number;
  gateway: string;
  status: 'Paid' | 'Unpaid' | 'Failed' | 'Refunded';
  paidAt?: string | null;
  createdAt: string;
}

export interface ManagerRecord extends UserProfile {
  store?: {
    _id: string;
    name: string;
    location: string;
    isActive: boolean;
  } | null;
}

export interface AdminOverviewStats {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  paidTransactions: number;
  salesTrend: { date: string; orders: number; sales: number }[];
  statusBreakdown: { status: string; count: number }[];
  categoryDistribution: { category: string; count: number }[];
}

export interface ManagerOverviewStats {
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
  salesTrend: { date: string; orders: number; sales: number }[];
  stockBreakdown: { name: string; value: number }[];
  statusBreakdown: { status: string; count: number }[];
}

export interface CustomerOverviewStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  recentOrders: OrderRecord[];
  statusBreakdown: { status: string; count: number }[];
}
