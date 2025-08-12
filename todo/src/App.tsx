import React, { Component } from 'react'
import type { TodoFilter } from './types/todo.js'
import { TodoManager, type TodoManagerState } from './services/TodoManager.js'
import TodoList from './components/TodoList.js'
import TodoForm from './components/TodoForm.js'
import './App.css'

interface AppState extends TodoManagerState {}

class App extends Component<{}, AppState> {
  private todoManager: TodoManager;
  private unsubscribe?: () => void;

  constructor(props: {}) {
    super(props);
    this.todoManager = new TodoManager();
    this.state = this.todoManager.getState();
  }

  componentDidMount() {
    this.unsubscribe = this.todoManager.subscribe((state) => {
      this.setState(state);
    });
  }

  componentWillUnmount() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  handleFilterChange = (filter: TodoFilter) => {
    this.todoManager.setFilter(filter);
  }

  render() {
    const { filter, loading, error } = this.state;
    const stats = this.todoManager.getStats();

    return (
      <div className="app">
        <header className="app-header">
          <h1>Todo App</h1>
          {stats.total > 0 && (
            <div className="stats">
              {stats.active} active, {stats.completed} completed
            </div>
          )}
        </header>
        <main>
          <TodoForm todoManager={this.todoManager} />
          <TodoList 
            todoManager={this.todoManager}
            filter={filter}
            loading={loading}
            error={error}
          />
          <div className="filters">
            <button 
              className={filter === 'all' ? 'active' : ''}
              onClick={() => this.handleFilterChange('all')}
            >
              All ({stats.total})
            </button>
            <button 
              className={filter === 'active' ? 'active' : ''}
              onClick={() => this.handleFilterChange('active')}
            >
              Active ({stats.active})
            </button>
            <button 
              className={filter === 'completed' ? 'active' : ''}
              onClick={() => this.handleFilterChange('completed')}
            >
              Completed ({stats.completed})
            </button>
          </div>
          {stats.completed > 0 && (
            <div className="actions">
              <button 
                onClick={() => this.todoManager.clearCompleted()}
                className="clear-completed"
              >
                Clear Completed
              </button>
            </div>
          )}
        </main>
      </div>
    )
  }
}

export default App
