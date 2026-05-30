'use client';
export default function Toasts({ notifications }) {
  return (
    <div style={{ position: 'fixed', top: 105, right: 12, zIndex: 200, display: 'flex', flexDirection: 'column', gap: 6, pointerEvents: 'none' }}>
      {notifications.map(n => (
        <div key={n.id} className="toast-in" style={{
          background: 'var(--bg2)',
          border: '1px solid var(--border2)',
          borderRadius: 8,
          padding: '8px 12px',
          fontSize: 12,
          color: 'var(--text)',
          maxWidth: 280,
          backdropFilter: 'blur(8px)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          fontFamily: 'DM Sans, sans-serif'
        }}>
          {n.msg}
        </div>
      ))}
    </div>
  );
}
