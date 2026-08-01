import { useState } from 'react'

const STATUS_OPTIONS = ['applied', 'interview', 'offer', 'rejected']

export default function AppModal({ initial, onSave, onClose }) {
  const [company, setCompany] = useState(initial?.company || '')
  const [role, setRole] = useState(initial?.role || '')
  const [status, setStatus] = useState(initial?.status || 'applied')
  const [location, setLocation] = useState(initial?.location || '')
  const [url, setUrl] = useState(initial?.url || '')
  const [notes, setNotes] = useState(initial?.notes || '')
  const [appliedDate, setAppliedDate] = useState(initial?.applied_date || '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!company.trim() || !role.trim()) {
      setError('Company and role are required')
      return
    }
    setLoading(true)
    setError('')
    try {
      await onSave({
        company,
        role,
        status,
        location: location || null,
        url: url || null,
        notes: notes || null,
        applied_date: appliedDate || null,
      })
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <h2 style={styles.title}>{initial ? 'Edit Application' : 'Add Application'}</h2>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Company *</label>
          <input
            style={styles.input}
            value={company}
            onChange={e => setCompany(e.target.value)}
            placeholder="e.g. Google"
          />

          <label style={styles.label}>Role *</label>
          <input
            style={styles.input}
            value={role}
            onChange={e => setRole(e.target.value)}
            placeholder="e.g. Software Engineering Intern"
          />

          <label style={styles.label}>Status</label>
          <select
            style={styles.input}
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>

          <label style={styles.label}>Location</label>
          <input
            style={styles.input}
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="e.g. Austin, TX (Remote)"
          />

          <label style={styles.label}>Job URL</label>
          <input
            style={styles.input}
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://..."
          />

          <label style={styles.label}>Applied Date</label>
          <input
            style={styles.input}
            type="date"
            value={appliedDate}
            onChange={e => setAppliedDate(e.target.value)}
          />

          <label style={styles.label}>Notes</label>
          <textarea
            style={{ ...styles.input, height: 80, resize: 'vertical' }}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Recruiter name, next steps, salary range..."
          />

          {error && <p style={styles.error}>{error}</p>}

          <div style={styles.actions}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.saveBtn} disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  modal: {
    background: '#fff',
    borderRadius: 12,
    padding: '32px 28px',
    width: '100%',
    maxWidth: 480,
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 8px 32px rgba(0,0,0,0.16)',
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    marginBottom: 20,
    color: '#1a1a1a',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: '#444',
    marginTop: 6,
  },
  input: {
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: 8,
    fontSize: 14,
    outline: 'none',
    width: '100%',
  },
  error: {
    color: '#e00',
    fontSize: 13,
    marginTop: 4,
  },
  actions: {
    display: 'flex',
    gap: 10,
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  cancelBtn: {
    padding: '10px 20px',
    background: '#f0f0f0',
    border: 'none',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    color: '#444',
  },
  saveBtn: {
    padding: '10px 20px',
    background: '#1877F2',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
  },
}
