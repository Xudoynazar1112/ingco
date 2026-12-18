export type Language = 'uz' | 'ru' | 'en';
export type ThemeMode = 'dark' | 'light';

export interface Category {
  id: number;
  parent: number | null;
  name_uz: string;
  name_ru: string;
  slug: string;
  image_url: string;
  display_count: number;
  product_count: number;
  sort_order: number;
  is_featured: boolean;
}

export interface ProductSpec {
  label_uz: string;
  label_ru: string;
  value: string;
}

export interface Product {
  id: number;
  sku: string;
  name_uz: string;
  name_ru: string;
  slug: string;
  brand: string;
  category: number;
  category_name_uz: string;
  category_name_ru: string;
  category_slug: string;
  price: number;
  old_price: number | null;
  discount_percent: number;
  image_url: string;
  power_type: 'battery' | 'corded' | 'manual' | 'accessory';
  voltage: string;
  is_new: boolean;
  is_deal_of_day: boolean;
  is_popular: boolean;
  in_stock: boolean;
  stock_qty: number;
  description_uz?: string;
  description_ru?: string;
  gallery?: string[];
  specs?: ProductSpec[];
  warranty_months?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface User {
  id: number;
  username: string;
  phone: string | null;
  full_name: string;
  telegram_id: number | null;
  telegram_username: string;
  language: Language;
  default_address: string;
}

export interface OrderItem {
  id: number;
  product: number;
  product_name: string;
  product_sku: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  image_url: string;
  slug: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_method: 'courier' | 'pickup';
  city: string;
  address: string;
  payment_method: 'cash' | 'click' | 'payme';
  comment: string;
  status: 'new' | 'confirmed' | 'delivering' | 'completed' | 'cancelled';
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  items: OrderItem[];
}
