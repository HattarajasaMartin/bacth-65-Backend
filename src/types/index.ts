export interface StockUpdateItem {
  productId: number;
  quantity: number;
}

export interface BatchUpdateBody {
  updates: StockUpdateItem[];
}

export interface CreateSupplierBody {
  name: string;
  email: string;
  phone?: string;
}

export interface CreateProductBody {
  name: string;
  description?: string;
  price: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  total?: number;
  error?: string;
}