export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface Pagination {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  perPage: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message?: string;

  data: T[];

  pagination: Pagination;
}

export interface ApiErrorResponse {
  success?: boolean;
  message: string;

  errors?: Record<string, string[]>;
}