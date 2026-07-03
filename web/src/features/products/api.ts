import { apiClient } from '../../shared/api/client';
import { PagedResult, Product, ProductFormValues } from './types';

export const productsApi = {
  getAll: async (page: number, pageSize: number, search?: string) => {
    const { data } = await apiClient.get<PagedResult<Product>>('/api/Products', {
      params: { page, pageSize, search: search || undefined },
    });
    return data;
  },

  create: async (values: ProductFormValues) => {
    const { data } = await apiClient.post<Product>('/api/Products', values);
    return data;
  },

  update: async (id: string, values: ProductFormValues) => {
    const { data } = await apiClient.put<Product>(`/api/Products/${id}`, values);
    return data;
  },

  remove: async (id: string) => {
    await apiClient.delete(`/api/Products/${id}`);
  },
};
