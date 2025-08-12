export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTodoRequest {
  text: string;
}

export interface UpdateTodoRequest {
  id: string;
  text?: string;
  completed?: boolean;
}

export type TodoFilter = 'all' | 'active' | 'completed';