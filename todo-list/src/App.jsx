import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [task, setTask] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('darkMode') === 'true'
  )

  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('myTasks')) || []
    } catch {
      return []
    }
  })

  const [filter, setFilter] = useState('all')
  const [editId, setEditId] = useState(null)

  useEffect(() => {
    localStorage.setItem('myTasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  const addTask = () => {
    if (!task.trim()) return

    if (editId !== null) {
      setTasks(tasks.map(item =>
        item.id === editId
          ? {
              ...item,
              text: task.trim(),
              priority,
              dueDate
            }
          : item
      ))
      setEditId(null)
    } else {
      setTasks([...tasks, {
        id: Date.now(),
        text: task.trim(),
        priority,
        dueDate,
        completed: false
      }])
    }

    setTask('')
    setPriority('Medium')
    setDueDate('')
  }

  const deleteTask = (id) => {
    setTasks(tasks.filter(item => item.id !== id))

    if (editId === id) {
      setEditId(null)
      setTask('')
      setDueDate('')
      setPriority('Medium')
    }
  }

  const toggleTask = (id) => {
    setTasks(tasks.map(item =>
      item.id === id
        ? { ...item, completed: !item.completed }
        : item
    ))
  }

  const editTask = (item) => {
    setTask(item.text)
    setPriority(item.priority || 'Medium')
    setDueDate(item.dueDate || '')
    setEditId(item.id)
  }

  const clearAll = () => {
    setTasks([])
    setTask('')
    setDueDate('')
    setEditId(null)
  }

  const completed = tasks.filter(item => item.completed).length
  const pending = tasks.length - completed

  const high = tasks.filter(item => item.priority === 'High').length
  const medium = tasks.filter(item => !item.priority || item.priority === 'Medium').length
  const low = tasks.filter(item => item.priority === 'Low').length

  const overdue = tasks.filter(item =>
    !item.completed &&
    item.dueDate &&
    item.dueDate < new Date().toLocaleDateString('en-CA')
  ).length

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0

  const filteredTasks = tasks.filter(item => {
    if (filter === 'completed') return item.completed
    if (filter === 'pending') return !item.completed
    return true
  })

  const formatDate = (date) => {
    if (!date) return 'No deadline'

    return new Date(date + 'T00:00:00').toLocaleDateString()
  }

  return (
    <div className={`container ${darkMode ? 'dark-mode' : ''}`}>

      <div className="header">
        <div>
          <h1>My Todo Dashboard</h1>
          <p className="subtitle">
            Manage your daily tasks efficiently
          </p>
        </div>

        <button
          className="theme-btn"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? '☀️ Light' : '🌙 Dark'}
        </button>
      </div>

      {/* Dashboard */}

      <div className="dashboard">

        <div className="stat-card total">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="stat-card done">
          <h3>Completed</h3>
          <h2>{completed}</h2>
        </div>

        <div className="stat-card pending">
          <h3>Pending</h3>
          <h2>{pending}</h2>
        </div>

      </div>

      {/* Progress */}

      <div className="progress-section">
        <div className="progress-heading">
          <strong>Task Progress</strong>
          <strong>{progress}%</strong>
        </div>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Priority Overview */}

      <h3 className="section-title">Priority Overview</h3>

      <div className="priority-summary">
        <div className="priority-box high-box">
          High: {high}
        </div>

        <div className="priority-box medium-box">
          Medium: {medium}
        </div>

        <div className="priority-box low-box">
          Low: {low}
        </div>
      </div>

      {/* Due Date Overview */}

      <div className="overdue-summary">
        Overdue Tasks: {overdue}
      </div>

      {/* Add Task */}

      <h3 className="section-title">
        {editId !== null ? 'Edit Task' : 'Add New Task'}
      </h3>

      <div className="input-area">

        <input
          type="text"
          placeholder="Enter your task..."
          value={task}
          onChange={e => setTask(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') addTask()
          }}
        />

        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
        >
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>

        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          aria-label="Task due date"
        />

        <button onClick={addTask}>
          {editId !== null ? 'Update' : 'Add Task'}
        </button>

        {editId !== null && (
          <button
            className="cancel-btn"
            onClick={() => {
              setEditId(null)
              setTask('')
              setDueDate('')
              setPriority('Medium')
            }}
          >
            Cancel
          </button>
        )}

      </div>

      {/* Filters */}

      <h3 className="section-title">My Tasks</h3>

      <div className="filters">
        <button onClick={() => setFilter('all')}>All</button>
        <button onClick={() => setFilter('pending')}>Pending</button>
        <button onClick={() => setFilter('completed')}>Completed</button>
      </div>

      {/* Task List */}

      <ul>
        {filteredTasks.map(item => {

          const isOverdue =
            !item.completed &&
            item.dueDate &&
            item.dueDate < new Date().toLocaleDateString('en-CA')

          return (
            <li key={item.id}>

              <span
                onClick={() => toggleTask(item.id)}
                className={item.completed ? 'completed' : ''}
              >
                {item.text}
              </span>

              <div className="task-details">

                <span className={`priority-tag ${(item.priority || 'Medium').toLowerCase()}`}>
                  {item.priority || 'Medium'}
                </span>

                <span className={isOverdue ? 'overdue-date' : 'due-date'}>
                  📅 {formatDate(item.dueDate)}
                  {isOverdue ? ' (Overdue)' : ''}
                </span>

              </div>

              <div className="actions">

                <button onClick={() => editTask(item)}>
                  Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deleteTask(item.id)}
                >
                  Delete
                </button>

              </div>

            </li>
          )
        })}
      </ul>

      {filteredTasks.length === 0 && (
        <p className="empty">No tasks found!</p>
      )}

      {tasks.length > 0 && (
        <button className="clear-btn" onClick={clearAll}>
          Clear All Tasks
        </button>
      )}

    </div>
  )
}

export default App