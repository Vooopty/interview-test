import type { Todo, CreateTodoRequest, UpdateTodoRequest, TodoFilter } from '../types/todo.js';
import { TodoApiService } from './todoApi.js';

export interface TodoManagerState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  filter: TodoFilter;
}

export type TodoManagerListener = (state: TodoManagerState) => void;

export class TodoManager {
  private state: TodoManagerState = {
    todos: [],
    loading: false,
    error: null,
    filter: 'all'
  };

  private listeners: Set<TodoManagerListener> = new Set();

  constructor() {
    this.loadTodos();
  }

  subscribe(listener: TodoManagerListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.state));
  }

  private setState(updates: Partial<TodoManagerState>) {
    this.state = { ...this.state, ...updates };
    this.notifyListeners();
  }

  async loadTodos() {
    try {
      this.setState({ loading: true, error: null });
      const todos = await TodoApiService.getTodos();
      this.setState({ todos, loading: false });
    } catch (error) {
      this.setState({ 
        error: 'Failed to load todos', 
        loading: false 
      });
      console.error('Error loading todos:', error);
    }
  }

  async createTodo(request: CreateTodoRequest) {
    try {
      this.setState({ loading: true, error: null });
      const newTodo = await TodoApiService.createTodo(request);
      this.setState({ 
        todos: [...this.state.todos, newTodo],
        loading: false 
      });
    } catch (error) {
      this.setState({ 
        error: 'Failed to create todo', 
        loading: false 
      });
      console.error('Error creating todo:', error);
    }
  }

  async updateTodo(request: UpdateTodoRequest) {
    try {
      this.setState({ loading: true, error: null });
      const updatedTodo = await TodoApiService.updateTodo(request);
      this.setState({
        todos: this.state.todos.map(todo => 
          todo.id === updatedTodo.id ? updatedTodo : todo
        ),
        loading: false
      });
    } catch (error) {
      this.setState({ 
        error: 'Failed to update todo', 
        loading: false 
      });
      console.error('Error updating todo:', error);
    }
  }

  async deleteTodo(id: string) {
    try {
      this.setState({ loading: true, error: null });
      await TodoApiService.deleteTodo(id);
      this.setState({
        todos: this.state.todos.filter(todo => todo.id !== id),
        loading: false
      });
    } catch (error) {
      this.setState({ 
        error: 'Failed to delete todo', 
        loading: false 
      });
      console.error('Error deleting todo:', error);
    }
  }

  async clearCompleted() {
    try {
      this.setState({ loading: true, error: null });
      await TodoApiService.clearCompleted();
      this.setState({
        todos: this.state.todos.filter(todo => !todo.completed),
        loading: false
      });
    } catch (error) {
      this.setState({ 
        error: 'Failed to clear completed todos', 
        loading: false 
      });
      console.error('Error clearing completed todos:', error);
    }
  }

  async toggleAll() {
    const allCompleted = this.state.todos.every(todo => todo.completed);
    const updates = this.state.todos.map(todo => 
      this.updateTodo({ id: todo.id, completed: !allCompleted })
    );
    await Promise.all(updates);
  }

  setFilter(filter: TodoFilter) {
    this.setState({ filter });
  }

  getFilteredTodos(): Todo[] {
    const { todos, filter } = this.state;
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }

  getStats() {
    const { todos } = this.state;
    return {
      total: todos.length,
      active: todos.filter(todo => !todo.completed).length,
      completed: todos.filter(todo => todo.completed).length
    };
  }

  getState(): TodoManagerState {
    return this.state;
  }
}