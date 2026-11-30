// Database Types
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  ingredients: string;
  category: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  // Present on /api/menu only when the 'show guest photos' setting is on
  photo_url?: string | null;
}

export type OrderStatus = 'new' | 'in_progress' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  order_number: number;
  guest_name: string;
  group_name: string | null;
  phone_number: string | null;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name: string;
  quantity: number;
  notes: string | null;
  is_custom: boolean;
  created_at: string;
}

// Extended Types for Frontend
export interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

export interface PopularDrink {
  item_name: string;
  order_count: number;
  is_custom: boolean;
}

// Cart Types
export interface CartItem {
  menuItemId?: string;
  name: string;
  description?: string;
  quantity: number;
  notes: string;
  isCustom: boolean;
}

// API Request/Response Types
export interface CreateOrderRequest {
  guest_name: string;
  group_name?: string;
  phone_number?: string;
  sms_consent?: boolean;
  items: {
    menu_item_id?: string;
    item_name: string;
    quantity: number;
    notes?: string;
    is_custom: boolean;
  }[];
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
  bartender_key?: string;
  session_auth?: boolean;
}

export interface GuestSearchResponse {
  names: string[];
}

// Recipe Book
export type RecipeAuthor = 'eric' | 'nick' | 'classic';
export const RECIPE_AUTHORS: RecipeAuthor[] = ['eric', 'nick', 'classic'];
export const AUTHOR_LABELS: Record<RecipeAuthor, string> = {
  eric: "Eric's",
  nick: "Nick's",
  classic: 'Classic',
};

export interface RecipeIngredient {
  amount: string;
  unit: string;
  item: string;
  note?: string;
}

export interface RecipePhoto {
  id: string;
  recipe_id: string;
  storage_path: string;
  url: string;
  is_headline: boolean;
  sort_order: number;
}

export interface Recipe {
  id: string;
  menu_item_id: string;
  author: RecipeAuthor;
  glass: string | null;
  method: string | null;
  ice: string | null;
  garnish: string | null;
  ingredients: RecipeIngredient[];
  steps: string[];
  notes: string | null;
  updated_at: string;
  photos: RecipePhoto[];
}

export interface RecipeDetail {
  drink: MenuItem;
  recipes: Partial<Record<RecipeAuthor, Recipe>>;
}

export type MenuStatus = 'tonight' | 'needs_recipe' | 'off_menu';

export interface RecipeBookEntry {
  menu_item_id: string;
  name: string;
  category: string;
  is_active: boolean;
  authors: RecipeAuthor[];
  glass: string | null;
  method: string | null;
  headline_url: string | null;
  photo_count: number;
  updated_at: string | null;
  status: MenuStatus;
}
