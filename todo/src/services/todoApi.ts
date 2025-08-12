import type { Todo, CreateTodoRequest, UpdateTodoRequest } from '../types/todo.js';

// Mock API delay to simulate network requests
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API service
export class TodoApiService {
  private static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  static async getTodos(): Promise<Todo[]> {
    await delay(300);
    const stored = localStorage.getItem('todos');
    
    if (!stored) {
      // Initialize with sample data
      const sampleTodos: Todo[] = [
        {
          id: this.generateId(),
          text: 'Learn React class components',
          completed: false,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: this.generateId(),
          text: 'Build a todo app with state management',
          completed: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: this.generateId(),
          text: 'Implement local data saving',
          completed: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      localStorage.setItem('todos', JSON.stringify(sampleTodos));
      return sampleTodos;
    }
    
    const todos = JSON.parse(stored);
    return todos.map((todo: any) => ({
      ...todo,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt)
    }));
  }

  static async createTodo(request: CreateTodoRequest): Promise<Todo> {
    await delay(200);
    const newTodo: Todo = {
      id: this.generateId(),
      text: request.text,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const todos = await this.getTodos();
    const updatedTodos = [...todos, newTodo];
    localStorage.setItem('todos', JSON.stringify(updatedTodos));
    
    return newTodo;
  }

  static async updateTodo(request: UpdateTodoRequest): Promise<Todo> {
    await delay(200);
    const todos = await this.getTodos();
    const todoIndex = todos.findIndex(todo => todo.id === request.id);
    
    if (todoIndex === -1) {
      throw new Error('Todo not found');
    }

    const updatedTodo = {
      ...todos[todoIndex],
      ...request,
      updatedAt: new Date()
    };

    todos[todoIndex] = updatedTodo;
    localStorage.setItem('todos', JSON.stringify(todos));
    
    return updatedTodo;
  }

  static async deleteTodo(id: string): Promise<void> {
    await delay(200);
    const todos = await this.getTodos();
    const filteredTodos = todos.filter(todo => todo.id !== id);
    localStorage.setItem('todos', JSON.stringify(filteredTodos));
  }

  static async clearCompleted(): Promise<void> {
    await delay(200);
    const todos = await this.getTodos();
    const activeTodos = todos.filter(todo => !todo.completed);
    localStorage.setItem('todos', JSON.stringify(activeTodos));
  }
}