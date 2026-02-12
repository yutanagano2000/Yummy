export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Customer {
  id: string;
  name: string;
  nameKana: string | null;
  phone: string | null;
  email: string | null;
  memo: string | null;
  createdAt: string;
  visits: { visitDate: string }[];
  tags: Tag[];
  _count: { visits: number };
}

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}
