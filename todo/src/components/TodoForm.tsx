import React, { Component } from 'react';
import { TodoManager } from '../services/TodoManager.js';

interface TodoFormProps {
  todoManager: TodoManager;
}

interface TodoFormState {
  inputValue: string;
  isSubmitting: boolean;
}

class TodoForm extends Component<TodoFormProps, TodoFormState> {
  constructor(props: TodoFormProps) {
    super(props);
    this.state = {
      inputValue: '',
      isSubmitting: false
    };
  }

  handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({ inputValue: event.target.value });
  }

  handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const { inputValue } = this.state;
    
    if (!inputValue.trim()) return;

    this.setState({ isSubmitting: true });
    
    try {
      await this.props.todoManager.createTodo({ text: inputValue.trim() });
      this.setState({ inputValue: '' });
    } catch (error) {
      console.error('Error creating todo:', error);
    } finally {
      this.setState({ isSubmitting: false });
    }
  }

  render() {
    const { inputValue, isSubmitting } = this.state;

    return (
      <form onSubmit={this.handleSubmit} className="todo-form">
        <input
          type="text"
          value={inputValue}
          onChange={this.handleInputChange}
          placeholder="What needs to be done?"
          disabled={isSubmitting}
          className="todo-input"
        />
        <button 
          type="submit" 
          disabled={isSubmitting || !inputValue.trim()}
          className="add-button"
        >
          {isSubmitting ? 'Adding...' : 'Add Todo'}
        </button>
      </form>
    );
  }
}

export default TodoForm;