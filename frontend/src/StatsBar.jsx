const STAT_CONFIG = [
  { key: 'total', label: 'Total', color: '#1877F2' },
  { key: 'applied', label: 'Applied', color: '#3b82f6' },
  { key: 'interview', label: 'Interviews', color: '#f59e0b' },
  { key: 'offer', label: 'Offers', color: '#10b981' },
  { key: 'rejected', label: 'Rejected', color: '#ef4444' },
]

export default function StatsBar({ stats }) {
  if (!stats) return null

  return (
    <div style={styles.bar}>
      {STAT_CONFIG.map(s => (
        <div key={s.key} style={styles.stat}>
          <span style={{ ...styles.number, color: s.color }}>{stats[s.key] || 0}</span>
          <span style={styles.label}>{s.label}</span>
        </div>
      ))}
    </div>
  )
}

const styles = {
  bar: {
    display: 'flex',
    gap: 12,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  stat: {
    background: '#fff',
    borderRadius: 10,
    padding: '14px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minWidth: 80,
    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    border: '1px solid #eee',
  },
  number: {
    fontSize: 26,
    fontWeight: 700,
    lineHeight: 1,
  },
  label: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
}
