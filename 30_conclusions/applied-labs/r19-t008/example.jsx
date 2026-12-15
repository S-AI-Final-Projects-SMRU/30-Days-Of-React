import React, { useRef, useState } from 'react'

export default function App({ initialTasks = [] }) {
  const [tasks, setTasks] = useState(initialTasks)
  const [title, setTitle] = useState('')
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const nextIdRef = useRef(1)

  const handleAdd = (event) => {
    event.preventDefault()
    const trimmed = title.trim()

    if (trimmed.length === 0) {
      setError('Task title cannot be blank.')
      setStatusMessage('')
      return
    }

    const newTask = {
      id: nextIdRef.current++,
      title: trimmed,
      completed: false,
    }

    setTasks((prev) => [...prev, newTask])
    setTitle('')
    setError('')
    setStatusMessage(`Added task: ${trimmed}`)
  }

  const handleToggle = (id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task
        const nextCompleted = !task.completed
        setStatusMessage(
          `${nextCompleted ? 'Completed' : 'Reopened'} task: ${task.title}`
        )
        return { ...task, completed: nextCompleted }
      })
    )
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '24px', maxWidth: '560px' }}>
      <h1>R19-T008: Capstone Task Board</h1>

      <form onSubmit={handleAdd} style={{ marginBottom: '12px' }}>
        <label htmlFor="task-input" style={{ display: 'block', marginBottom: '6px' }}>
          New task
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            id="task-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-invalid={error ? 'true' : 'false'}
            data-testid="task-input"
          />
          <button type="submit" data-testid="add-task-btn">
            Add Task
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" data-testid="error-feedback" style={{ color: '#b91c1c' }}>
          {error}
        </p>
      )}

      {statusMessage && (
        <p role="status" data-testid="status-feedback" style={{ color: '#15803d' }}>
          {statusMessage}
        </p>
      )}

      <div role="group" aria-label="Filter tasks" style={{ display: 'flex', gap: '8px', margin: '16px 0' }}>
        <button type="button" data-testid="filter-all" onClick={() => setFilter('all')}>
          All
        </button>
        <button type="button" data-testid="filter-active" onClick={() => setFilter('active')}>
          Active
        </button>
        <button type="button" data-testid="filter-completed" onClick={() => setFilter('completed')}>
          Completed
        </button>
      </div>

      {filteredTasks.length === 0 ? (
        <p data-testid="empty-state">No tasks match the current filter.</p>
      ) : (
        <ul data-testid="task-list" style={{ listStyle: 'none', padding: 0 }}>
          {filteredTasks.map((task) => (
            <li
              key={task.id}
              data-testid={`task-item-${task.id}`}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}
            >
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => handleToggle(task.id)}
                aria-label={`Toggle ${task.title}`}
                data-testid={`toggle-task-${task.id}`}
              />
              <span
                style={{
                  textDecoration: task.completed ? 'line-through' : 'none',
                }}
              >
                {task.title}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
