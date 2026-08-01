import { api } from './api'

const COLUMNS = [
  { key: 'applied', label: 'Applied', color: '#3b82f6' },
  { key: 'interview', label: 'Interview', color: '#f59e0b' },
  { key: 'offer', label: 'Offer', color: '#10b981' },
  { key: 'rejected', label: 'Rejected', color: '#ef4444' },
]

export default function KanbanBoard({ applications, onEdit, onDelete, onStatusChange }) {
  async function handleStatusChange(app, newStatus) {
    try {
      await api.updateApplication(app.id, { status: newStatus })
      onStatusChange()
    } catch (err) {
      alert('Failed to update status: ' + err.message)
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div style={styles.board}>
      {COLUMNS.map(col => {
        const apps = applications.filter(a => a.status === col.key)
        return (
          <div key={col.key} style={styles.column}>
            <div style={{ ...styles.colHeader, borderTop: `3px solid ${col.color}` }}>
              <span style={{ color: col.color, fontWeight: 700 }}>{col.label}</span>
              <span style={styles.count}>{apps.length}</span>
            </div>

            <div style={styles.cards}>
              {apps.length === 0 && (
                <p style={styles.empty}>No applications here</p>
              )}
              {apps.map(app => (
                <div key={app.id} style={styles.card}>
                  <div style={styles.cardTop}>
                    <p style={styles.company}>{app.company}</p>
                    <div style={styles.cardActions}>
                      <button style={styles.iconBtn} onClick={() => onEdit(app)} title="Edit">
                        Edit
                      </button>
                      <button
                        style={{ ...styles.iconBtn, color: '#e00' }}
                        onClick={() => onDelete(app.id)}
                        title="Delete"
                      >
                        Del
                      </button>
                    </div>
                  </div>

                  <p style={styles.role}>{app.role}</p>

                  {app.location && (
                    <p style={styles.meta}>{app.location}</p>
                  )}
                  {app.applied_date && (
                    <p style={styles.meta}>Applied {formatDate(app.applied_date)}</p>
                  )}
                  {app.notes && (
                    <p style={styles.notes}>{app.notes}</p>
                  )}

                  <select
                    style={styles.statusSelect}
                    value={app.status}
                    onChange={e => handleStatusChange(app, e.target.value)}
                  >
                    {COLUMNS.map(c => (
                      <option key={c.key} value={c.key}>{c.label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const styles = {
  board: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16,
    padding: '0 0 32px 0',
  },
  column: {
    background: '#f8f9fa',
    borderRadius: 10,
    overflow: 'hidden',
  },
  colHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 16px 10px',
    background: '#fff',
    borderBottom: '1px solid #eee',
  },
  count: {
    background: '#eee',
    borderRadius: 12,
    padding: '2px 8px',
    fontSize: 12,
    fontWeight: 700,
    color: '#555',
  },
  cards: {
    padding: 10,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    minHeight: 120,
  },
  empty: {
    color: '#bbb',
    fontSize: 13,
    textAlign: 'center',
    paddingTop: 20,
  },
  card: {
    background: '#fff',
    borderRadius: 8,
    padding: '12px 14px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    border: '1px solid #eee',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  company: {
    fontWeight: 700,
    fontSize: 14,
    color: '#1a1a1a',
  },
  role: {
    fontSize: 13,
    color: '#444',
    marginBottom: 4,
  },
  meta: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  notes: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
    padding: '6px 8px',
    background: '#f8f9fa',
    borderRadius: 6,
    lineHeight: 1.4,
  },
  cardActions: {
    display: 'flex',
    gap: 6,
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    fontSize: 12,
    color: '#1877F2',
    padding: '2px 4px',
    cursor: 'pointer',
  },
  statusSelect: {
    marginTop: 10,
    width: '100%',
    padding: '6px 8px',
    border: '1px solid #ddd',
    borderRadius: 6,
    fontSize: 12,
    background: '#f8f9fa',
  },
}
