import { useState, useEffect } from 'react'
import Auth from './Auth'
import KanbanBoard from './KanbanBoard'
import StatsBar from './StatsBar'
import AppModal from './AppModal'
import { api } from './api'

export default function App() {
  const [user, setUser] = useState(localStorage.getItem('name') || null)
  const [applications, setApplications] = useState([])
  const [stats, setStats] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editingApp, setEditingApp] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  async function loadData() {
    setLoading(true)
    try {
      const [apps, statsData] = await Promise.all([
        api.getApplications(),
        api.getStats(),
      ])
      setApplications(apps)
      setStats(statsData)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }

  function handleLogin(name) {
    setUser(name)
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('name')
    setUser(null)
    setApplications([])
    setStats(null)
  }

  async function handleCreate(body) {
    await api.createApplication(body)
    await loadData()
  }

  async function handleUpdate(body) {
    await api.updateApplication(editingApp.id, body)
    await loadData()
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this application?')) return
    await api.deleteApplication(id)
    await loadData()
  }

  function openEdit(app) {
    setEditingApp(app)
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditingApp(null)
  }

  const filtered = applications.filter(a => {
    const q = search.toLowerCase()
    return (
      a.company.toLowerCase().includes(q) ||
      a.role.toLowerCase().includes(q) ||
      (a.location && a.location.toLowerCase().includes(q))
    )
  })

  if (!user) {
    return <Auth onLogin={handleLogin} />
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.logo}>JobTracker</h1>
        <div style={styles.headerRight}>
          <span style={styles.userName}>Hi, {user}</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.toolbar}>
          <input
            style={styles.search}
            placeholder="Search by company, role, or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button
            style={styles.addBtn}
            onClick={() => { setEditingApp(null); setShowModal(true) }}
          >
            + Add Application
          </button>
        </div>

        <StatsBar stats={stats} />

        {loading ? (
          <p style={styles.loadingText}>Loading...</p>
        ) : (
          <KanbanBoard
            applications={filtered}
            onEdit={openEdit}
            onDelete={handleDelete}
            onStatusChange={loadData}
          />
        )}
      </main>

      {showModal && (
        <AppModal
          initial={editingApp}
          onSave={editingApp ? handleUpdate : handleCreate}
          onClose={closeModal}
        />
      )}
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f4f6f9',
  },
  header: {
    background: '#fff',
    borderBottom: '1px solid #e5e7eb',
    padding: '0 28px',
    height: 56,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  logo: {
    fontSize: 20,
    fontWeight: 700,
    color: '#1877F2',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  userName: {
    fontSize: 14,
    color: '#555',
  },
  logoutBtn: {
    background: 'none',
    border: '1px solid #ddd',
    borderRadius: 8,
    padding: '6px 14px',
    fontSize: 13,
    color: '#444',
    cursor: 'pointer',
  },
  main: {
    padding: '28px 28px 0',
    maxWidth: 1400,
    margin: '0 auto',
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    gap: 14,
  },
  search: {
    flex: 1,
    padding: '10px 14px',
    border: '1px solid #ddd',
    borderRadius: 8,
    fontSize: 14,
    background: '#fff',
    outline: 'none',
    maxWidth: 400,
  },
  addBtn: {
    padding: '10px 20px',
    background: '#1877F2',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
  loadingText: {
    textAlign: 'center',
    color: '#888',
    padding: 40,
  },
}
