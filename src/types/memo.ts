export type Memo = {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  dueDate: string;
  checked: boolean;
};

export type SortOrder = 'asc' | 'desc';
