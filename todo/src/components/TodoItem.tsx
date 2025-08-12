import React, { Component } from 'react';
import type { Todo } from '../types/todo.js';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, text: string) => void;
}

interface TodoItemState {
  isEditing: boolean;
  editText: string;
}

class TodoItem extends Component<TodoItemProps, TodoItemState> {
  private inputRef: React.RefObject<HTMLInputElement>;

  constructor(props: TodoItemProps) {
    super(props);
    this.state = {
      isEditing: false,
      editText: props.todo.text
    };
    this.inputRef = React.createRef();
  }

  componentDidUpdate(prevProps: TodoItemProps, prevState: TodoItemState) {
    if (!prevState.isEditing && this.state.isEditing && this.inputRef.current) {
      this.inputRef.current.focus();
      this.inputRef.current.select();
    }
  }

  handleDoubleClick = () => {
    this.setState({ 
      isEditing: true, 
      editText: this.props.todo.text 
    });
  }

  handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    this.setState({ editText: event.target.value });
  }

  handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      this.handleSave();
    } else if (event.key === 'Escape') {
      this.handleCancel();
    }
  }

  handleInputBlur = () => {
    this.handleSave();
  }

  handleSave = async () => {
    const { editText } = this.state;
    const trimmedText = editText.trim();
    
    if (trimmedText && trimmedText !== this.props.todo.text) {
      try {
        await this.props.onUpdate(this.props.todo.id, trimmedText);
      } catch (error) {
        console.error('Error updating todo:', error);
        // Reset to original text on error
        this.setState({ editText: this.props.todo.text });
      }
    }
    this.setState({ isEditing: false });
  }

  handleCancel = () => {
    this.setState({ 
      isEditing: false, 
      editText: this.props.todo.text 
    });
  }

  handleToggle = () => {
    this.props.onToggle(this.props.todo.id);
  }

  handleDelete = () => {
    this.props.onDelete(this.props.todo.id);
  }

  render() {
    const { todo } = this.props;
    const { isEditing, editText } = this.state;

    return (
      <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
        <div className="todo-content">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={this.handleToggle}
            className="todo-checkbox"
          />
          
          {isEditing ? (
            <input
              ref={this.inputRef}
              type="text"
              value={editText}
              onChange={this.handleInputChange}
              onKeyDown={this.handleInputKeyDown}
              onBlur={this.handleInputBlur}
              className="todo-edit-input"
            />
          ) : (
            <span
              className="todo-text"
              onDoubleClick={this.handleDoubleClick}
            >
              {todo.text}
            </span>
          )}
        </div>
        
        <button
          onClick={this.handleDelete}
          className="delete-button"
          aria-label="Delete todo"
        >
          ×
        </button>
      </div>
    );
  }
}

export default TodoItem;