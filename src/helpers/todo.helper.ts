import { Types } from "mongoose";
export interface TodoBody {
  title: string;
  description: string;
  status: string;
  assignedTo: Types.ObjectId;
  priority: string;
  dueDate: Date;
}

export interface SearchBody {
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: string;
  search: string;
}
