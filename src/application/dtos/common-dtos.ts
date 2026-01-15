export interface PaginatedResultDTO<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
