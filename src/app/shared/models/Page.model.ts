export interface Page<T> {
  content: T[];
  number: number;
  totalPages: number;
  totalElements: number;
  empty: boolean;
  first: boolean;
  last: boolean;
}
