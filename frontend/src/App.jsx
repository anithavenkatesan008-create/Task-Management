
import { useState, useEffect } from 'react'
import './App.css'

const API = 'http://localhost:5000'

function App() {
  const [page, setPage] = useState('login')
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token') || '')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [tasks, setTasks] = useState([])
  const [taskName, setTaskName] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')
  const [editId, setEditId] = useState(null)

  const [searchText, setSearchText] = useState('')
  const [filter, setFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [dueDateFilter, setDueDateFilter] = useState('all')
  const [message, setMessage] = useState('')

  // Get today's date in YYYY-MM-DD format
  function getTodayDate() {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  // Convert task due date into YYYY-MM-DD
  function getTaskDueDate(task) {
    if (!task.due_date) return ''

    return String(task.due_date).slice(0, 10)
  }

  async function loadTasks(authToken) {
    try {
      const response = await fetch(`${API}/api/tasks`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to load tasks')
      }

      setTasks(data)
    } catch (error) {
      setMessage(error.message)
    }
  }

  useEffect(() => {
    if (!token) return

    async function restoreSession() {
      try {
        const response = await fetch(`${API}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) {
          throw new Error('Login expired')
        }

        const data = await response.json()
        setUser(data.user)
        setPage('dashboard')
        await loadTasks(token)
      } catch (error) {
        localStorage.removeItem('token')
        setToken('')
        setUser(null)
        setPage('login')
      }
    }

    restoreSession()
  }, [])

  async function register() {
    setMessage('')

    if (!name.trim() || !email.trim() || !password) {
      setMessage('Please fill in all fields')
      return
    }

    try {
      const response = await fetch(`${API}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed')
      }

      setMessage('Registration successful! Please login.')
      setName('')
      setEmail('')
      setPassword('')
      setPage('login')
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function login() {
    setMessage('')

    if (!email.trim() || !password) {
      setMessage('Please enter email and password')
      return
    }

    try {
      const response = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      localStorage.setItem('token', data.token)
      setToken(data.token)
      setUser(data.user)
      setPage('dashboard')

      setEmail('')
      setPassword('')
      setMessage('')

      await loadTasks(data.token)
    } catch (error) {
      setMessage(error.message)
    }
  }

  function logout() {
    localStorage.removeItem('token')
    setToken('')
    setUser(null)
    setTasks([])
    setTaskName('')
    setPriority('Medium')
    setDueDate('')
    setSearchText('')
    setFilter('all')
    setPriorityFilter('all')
    setDueDateFilter('all')
    setEditId(null)
    setMessage('')
    setPage('login')
  }

  async function addTask() {
    if (!taskName.trim()) {
      setMessage('Please enter a task')
      return
    }

    setMessage('')

    try {
      const url = editId
        ? `${API}/api/tasks/${editId}`
        : `${API}/api/tasks`

      const response = await fetch(url, {
        method: editId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: taskName.trim(),
          priority,
          due_date: dueDate || null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to save task')
      }

      setTaskName('')
      setPriority('Medium')
      setDueDate('')
      setEditId(null)
      setMessage('')
      await loadTasks(token)
    } catch (error) {
      setMessage(error.message)
    }
  }

  async function completeTask(task) {
    try {
      const response = await fetch(`${API}/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          completed: !Boolean(task.completed)
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update task')
      }

      await loadTasks(token)
    } catch (error) {
      setMessage(error.message)
    }
  }

  function editTask(task) {
    setTaskName(task.title)
    setPriority(task.priority || 'Medium')
    setDueDate(getTaskDueDate(task))
    setEditId(task.id)
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteTask(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this task?'
    )

    if (!confirmDelete) return

    try {
      const response = await fetch(`${API}/api/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete task')
      }

      await loadTasks(token)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const completedTasks = tasks.filter(
    task => Boolean(task.completed)
  ).length

  const pendingTasks = tasks.length - completedTasks

  // Apply search, status, priority and due date filters
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchText.toLowerCase())

    // Status filter
    const matchesStatus =
      filter === 'all' ||
      (filter === 'completed' && Boolean(task.completed)) ||
      (filter === 'pending' && !Boolean(task.completed))

    // Priority filter
    const taskPriority = task.priority || 'Medium'

    const matchesPriority =
      priorityFilter === 'all' ||
      taskPriority.toLowerCase() === priorityFilter.toLowerCase()

    // Due date filter
    const taskDate = getTaskDueDate(task)
    const today = getTodayDate()

    let matchesDueDate = true

    if (dueDateFilter === 'overdue') {
      matchesDueDate =
        taskDate !== '' &&
        taskDate < today &&
        !Boolean(task.completed)
    } else if (dueDateFilter === 'today') {
      matchesDueDate = taskDate === today
    } else if (dueDateFilter === 'upcoming') {
      matchesDueDate = taskDate !== '' && taskDate > today
    } else if (dueDateFilter === 'no-date') {
      matchesDueDate = taskDate === ''
    }

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesDueDate
    )
  })

  const profileInitial = user?.name
    ? user.name.charAt(0).toUpperCase()
    : 'U'

  if (page === 'login' || page === 'register') {
    return (
      <div className="auth-container">
        <div className="auth-glow auth-glow-one"></div>
        <div className="auth-glow auth-glow-two"></div>

        <div className="auth-box">
          <div className="brand-mark">T</div>
          <h1>TaskFlow<span>.</span></h1>
          <p className="auth-subtitle">
            Plan smarter. Get more done.
          </p>

          <div className="auth-heading">
            <h2>
              {page === 'login' ? 'Welcome Back!' : 'Create Account'}
            </h2>
            <p>
              {page === 'login'
                ? 'Login to continue your productivity journey.'
                : 'Create your account and start organizing.'}
            </p>
          </div>

          {message && (
            <div className="message">{message}</div>
          )}

          {page === 'register' && (
            <div className="input-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          )}

          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  page === 'login' ? login() : register()
                }
              }}
            />
          </div>

          <button
            className="auth-btn"
            onClick={page === 'login' ? login : register}
          >
            {page === 'login' ? 'Login to Account' : 'Create Account'}
            <span>→</span>
          </button>

          <p className="switch-text">
            {page === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}

            <span
              onClick={() => {
                setMessage('')
                setPage(page === 'login' ? 'register' : 'login')
              }}
            >
              {page === 'login' ? 'Register' : 'Login'}
            </span>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div className="dashboard-glow"></div>

      <header className="header">
        <div className="brand-area">
          <div className="brand-mark small">T</div>
          <div>
            <h1>TaskFlow<span>.</span></h1>
            <p>YOUR PERSONAL WORKSPACE</p>
          </div>
        </div>

        <div className="header-right">
          <div className="profile-card">
            <div className="profile-avatar">
              {profileInitial}
            </div>
            <div className="profile-details">
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          <button className="logout-btn" onClick={logout}>
            <span>↗</span> Logout
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR PRODUCTIVITY SPACE</p>
            <h2>Let's get things <span>done.</span></h2>
            <p className="welcome-text">
              Welcome back, {user?.name}! Here's your task overview.
            </p>
          </div>

          <div className="date-chip">
            <span className="date-dot"></span>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          </div>
        </section>

        <section className="stats-container">
          <div className="stat-card total-card">
            <div className="stat-top">
              <span>Total Tasks</span>
              <div className="stat-icon">▤</div>
            </div>
            <h2>{tasks.length}</h2>
            <p>All your tasks</p>
          </div>

          <div className="stat-card completed-card">
            <div className="stat-top">
              <span>Completed</span>
              <div className="stat-icon">✓</div>
            </div>
            <h2>{completedTasks}</h2>
            <p>Tasks finished</p>
          </div>

          <div className="stat-card pending-card">
            <div className="stat-top">
              <span>Pending</span>
              <div className="stat-icon">◷</div>
            </div>
            <h2>{pendingTasks}</h2>
            <p>Still in progress</p>
          </div>
        </section>

        <section className="task-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">STAY ON TRACK</p>
              <h2>My Tasks<span>.</span></h2>
            </div>

            <span className="task-count">
              {tasks.length} {tasks.length === 1 ? 'TASK' : 'TASKS'}
            </span>
          </div>

          {message && (
            <div className="message">{message}</div>
          )}

          <div className="task-form-card">
            <div className="form-title">
              <div className="form-icon">＋</div>
              <div>
                <h3>{editId ? 'Update your task' : 'Create a new task'}</h3>
                <p>Add details and keep your day organized.</p>
              </div>
            </div>

            <div className="task-form">
              <div className="input-group task-name-group">
                <label>Task Name</label>
                <input
                  type="text"
                  placeholder="What do you need to get done?"
                  value={taskName}
                  onChange={e => setTaskName(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') addTask()
                  }}
                />
              </div>

              <div className="input-group">
                <label>Priority</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="input-group">
                <label>Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                />
              </div>

              <button className="add-btn" onClick={addTask}>
                {editId ? 'Update Task' : 'Add Task'}
                <span>→</span>
              </button>
            </div>

            {editId && (
              <button
                className="cancel-edit"
                onClick={() => {
                  setEditId(null)
                  setTaskName('')
                  setPriority('Medium')
                  setDueDate('')
                  setMessage('')
                }}
              >
                Cancel editing
              </button>
            )}
          </div>

          <div className="task-toolbar">
            <div>
              <h3>All your tasks</h3>
              <p>Manage and track your daily progress.</p>
            </div>

            <div className="task-controls">
              {/* Search */}
              <input
                className="search-input"
                type="text"
                placeholder="⌕ Search tasks..."
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
              />

              {/* Status Filter */}
              <select
                className="filter-select"
                value={filter}
                onChange={e => setFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>

              {/* Priority Filter */}
              <select
                className="filter-select"
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
              >
                <option value="all">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              {/* Due Date Filter */}
              <select
                className="filter-select"
                value={dueDateFilter}
                onChange={e => setDueDateFilter(e.target.value)}
              >
                <option value="all">All Dates</option>
                <option value="overdue">Overdue</option>
                <option value="today">Due Today</option>
                <option value="upcoming">Upcoming</option>
                <option value="no-date">No Due Date</option>
              </select>
            </div>
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-message">
                <div className="empty-icon">✦</div>
                <h3>
                  {tasks.length === 0
                    ? 'Your space is clear!'
                    : 'No matching tasks'}
                </h3>
                <p>
                  {tasks.length === 0
                    ? 'Add your first task above and make today productive.'
                    : 'Try another search or change the filters.'}
                </p>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div className="task-item" key={task.id}>
                  <div className="task-info">
                    <input
                      className="task-checkbox"
                      type="checkbox"
                      checked={Boolean(task.completed)}
                      onChange={() => completeTask(task)}
                    />

                    <div className="task-details">
                      <span className={
                        task.completed ? 'completed-task' : 'task-title'
                      }>
                        {task.title}
                      </span>

                      <div className="task-metadata">
                        <span className={`priority-badge ${String(task.priority || 'Medium').toLowerCase()}`}>
                          {task.priority || 'Medium'} Priority
                        </span>

                        <span className="due-date">
                          Due: {task.due_date
                            ? new Date(
                                getTaskDueDate(task) + 'T00:00:00'
                              ).toLocaleDateString('en-IN')
                            : 'Not set'}
                        </span>

                        <span className={`status-label ${task.completed ? 'done' : 'waiting'}`}>
                          {task.completed ? 'Completed' : 'In Progress'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="task-actions">
                    <button
                      className="complete-btn"
                      onClick={() => completeTask(task)}
                    >
                      {task.completed ? 'Undo' : 'Complete'}
                    </button>

                    <button
                      className="edit-btn"
                      onClick={() => editTask(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <footer className="footer">
          <p>Made for better productivity with <span>TaskFlow.</span></p>
        </footer>
      </main>
    </div>
  )
}

export default App
