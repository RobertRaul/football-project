// User Types
export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at: string;
}

// Field (Cancha) Types
export interface Field {
  id: string;
  name: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  email?: string;
  whatsapp?: string;
  image_url?: string;
  images?: string[];
  price_per_hour?: number;
  rating?: number;
  opening_hours?: string;
  amenities?: string[];
  field_type?: 'futbol_5' | 'futbol_7' | 'futbol_11';
  surface_type?: 'cesped_natural' | 'cesped_sintetico' | 'tierra';
  created_at: string;
  updated_at: string;
}

// Comment Types
export interface Comment {
  id: string;
  field_id: string;
  user_id: string;
  user?: User;
  content: string;
  rating: number;
  created_at: string;
  updated_at: string;
}

// Favorite Types
export interface Favorite {
  id: string;
  user_id: string;
  field_id: string;
  field?: Field;
  created_at: string;
}

// Navigation Types
export type RootStackParamList = {
  MainTabs: undefined;
  FieldDetail: { fieldId: string };
  Auth: undefined;
};

export type MainTabsParamList = {
  Home: undefined;
  Map: undefined;
  Favorites: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// API Response Types
export interface ApiResponse<T> {
  data: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
}
