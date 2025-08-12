import React, { Component } from 'react';
import type { TodoFilter } from '../types/todo.js';
import { TodoManager } from '../services/TodoManager.js';
import TodoItem from './TodoItem.js';

interface TodoListProps {
  todoManager: TodoManager;
  filter: TodoFilter;
  loading: boolean;
  error: string | null;
}

class TodoList extends Component<TodoListProps> {
  handleToggleTodo = async (id: string) => {
    const todos = this.props.todoManager.getState().todos;
    const todo = todos.find(t => t.id === id);
    if (todo) {
      await this.props.todoManager.updateTodo({
        id,
        completed: !todo.completed
      });
    }
  }

  handleDeleteTodo = async (id: string) => {
    await this.props.todoManager.deleteTodo(id);
  }

  handleUpdateTodo = async (id: string, text: string) => {
    await this.props.todoManager.updateTodo({ id, text });
  }

  render() {
    const { loading, error, todoManager } = this.props;
    const filteredTodos = todoManager.getFilteredTodos();

    if (loading) {
      return <div className="loading">Loading todos...</div>;
    }

    if (error) {
      return <div className="error">Error: {error}</div>;
    }

    if (filteredTodos.length === 0) {
      const allTodos = todoManager.getState().todos;
      const message = allTodos.length === 0 
        ? "No todos yet. Add one above!" 
        : `No ${this.props.filter} todos`;
      return <div className="empty-state">{message}</div>;
    }

    return (
      <div className="todo-list">
        {filteredTodos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={this.handleToggleTodo}
            onDelete={this.handleDeleteTodo}
            onUpdate={this.handleUpdateTodo}
          />
        ))}
      </div>
    );
  }
}

export default TodoList;