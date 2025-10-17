import axios from 'axios';
import { Field, Comment, Favorite, ApiResponse, PaginatedResponse } from '@types/index';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8001/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for adding auth token
api.interceptors.request.use(
  async (config) => {
    // You can add auth token here if needed
    // const token = await AsyncStorage.getItem('auth_token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Fields API
export const fieldsApi = {
  getAll: async (page: number = 1, pageSize: number = 10): Promise<PaginatedResponse<Field>> => {
    const response = await api.get<PaginatedResponse<Field>>('/fields', {
      params: { page, page_size: pageSize },
    });
    return response.data;
  },

  getById: async (id: string): Promise<Field> => {
    const response = await api.get<ApiResponse<Field>>(`/fields/${id}`);
    return response.data.data;
  },

  search: async (query: string): Promise<Field[]> => {
    const response = await api.get<ApiResponse<Field[]>>('/fields/search', {
      params: { q: query },
    });
    return response.data.data;
  },

  getNearby: async (latitude: number, longitude: number, radius: number = 5): Promise<Field[]> => {
    const response = await api.get<ApiResponse<Field[]>>('/fields/nearby', {
      params: { lat: latitude, lng: longitude, radius },
    });
    return response.data.data;
  },
};

// Comments API
export const commentsApi = {
  getByFieldId: async (fieldId: string): Promise<Comment[]> => {
    const response = await api.get<ApiResponse<Comment[]>>(`/fields/${fieldId}/comments`);
    return response.data.data;
  },

  create: async (fieldId: string, content: string, rating: number, userId: string): Promise<Comment> => {
    const response = await api.post<ApiResponse<Comment>>('/comments', {
      field_id: fieldId,
      user_id: userId,
      content,
      rating,
    });
    return response.data.data;
  },

  delete: async (commentId: string): Promise<void> => {
    await api.delete(`/comments/${commentId}`);
  },
};

// Favorites API
export const favoritesApi = {
  getByUserId: async (userId: string): Promise<Favorite[]> => {
    const response = await api.get<ApiResponse<Favorite[]>>(`/users/${userId}/favorites`);
    return response.data.data;
  },

  add: async (userId: string, fieldId: string): Promise<Favorite> => {
    const response = await api.post<ApiResponse<Favorite>>('/favorites', {
      user_id: userId,
      field_id: fieldId,
    });
    return response.data.data;
  },

  remove: async (favoriteId: string): Promise<void> => {
    await api.delete(`/favorites/${favoriteId}`);
  },

  check: async (userId: string, fieldId: string): Promise<boolean> => {
    try {
      const response = await api.get<ApiResponse<{ is_favorite: boolean }>>(
        `/favorites/check`,
        {
          params: { user_id: userId, field_id: fieldId },
        }
      );
      return response.data.data.is_favorite;
    } catch (error) {
      return false;
    }
  },
};

export default api;
