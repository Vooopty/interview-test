import { useState, useEffect, useCallback } from 'react';
import type { Todo, CreateTodoRequest, UpdateTodoRequest, TodoFilter } from '../types/todo.js';
import { TodoApiService } from '../services/todoApi.js';

export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<TodoFilter>('all');

  const loadTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedTodos = await TodoApiService.getTodos();
      setTodos(fetchedTodos);
    } catch (err) {
      setError('Failed to load todos');
      console.error('Error loading todos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTodo = useCallback(async (request: CreateTodoRequest) => {
    try {
      setLoading(true);
      setError(null);
      const newTodo = await TodoApiService.createTodo(request);
      setTodos(prev => [...prev, newTodo]);
    } catch (err) {
      setError('Failed to create todo');
      console.error('Error creating todo:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTodo = useCallback(async (request: UpdateTodoRequest) => {
    try {
      setLoading(true);
      setError(null);
      const updatedTodo = await TodoApiService.updateTodo(request);
      setTodos(prev => prev.map(todo => 
        todo.id === updatedTodo.id ? updatedTodo : todo
      ));
    } catch (err) {
      setError('Failed to update todo');
      console.error('Error updating todo:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTodo = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await TodoApiService.deleteTodo(id);
      setTodos(prev => prev.filter(todo => todo.id !== id));
    } catch (err) {
      setError('Failed to delete todo');
      console.error('Error deleting todo:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearCompleted = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await TodoApiService.clearCompleted();
      setTodos(prev => prev.filter(todo => !todo.completed));
    } catch (err) {
      setError('Failed to clear completed todos');
      console.error('Error clearing completed todos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleAll = useCallback(async () => {
    const allCompleted = todos.every(todo => todo.completed);
    const updates = todos.map(todo => 
      updateTodo({ id: todo.id, completed: !allCompleted })
    );
    await Promise.all(updates);
  }, [todos, updateTodo]);

  const filteredTodos = todos.filter(todo => {
    switch (filter) {
      case 'active':
        return !todo.completed;
      case 'completed':
        return todo.completed;
      default:
        return true;
    }
  });

  const stats = {
    total: todos.length,
    active: todos.filter(todo => !todo.completed).length,
    completed: todos.filter(todo => todo.completed).length
  };

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  return {
    todos: filteredTodos,
    loading,
    error,
    filter,
    stats,
    setFilter,
    createTodo,
    updateTodo,
    deleteTodo,
    clearCompleted,
    toggleAll,
    refreshTodos: loadTodos
  };
};