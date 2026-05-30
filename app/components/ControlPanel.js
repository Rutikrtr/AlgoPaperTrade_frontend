'use client';

export default function ControlPanel({ autoTrading, setAutoTrading, activeStrategy, setActiveStrategy, strategies, capital, totalPnl }) {
  return (
    <div style={{
      position: 'fixed', bottom: 64, left: 12, right: 12, zIndex: 90,
      background: 'rgba(13,19,24,0.98)', border: '1px solid var(--border)',
      borderRadius: 14, padding: '12px 14px', backdropFilter: 'blur(12px)',
      display: 'flex', alignItems: 'center', gap: 10
    }}>
      {/* Auto trading toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'JetBrains Mono', whiteSpace: 'nowrap' }}>AUTO</span>
        <div
          onClick={() => setAutoTrading(!autoTrading)}
          style={{
            width: 44, height: 24, borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
            background: autoTrading ? 'rgba(0,214,143,0.3)' : 'var(--bg3)',
            border: `2px solid ${autoTrading ? 'rgba(0,214,143,0.6)' : 'var(--border2)'}`,
            position: 'relative'
          }}
        >
          <div style={{
            position: 'absolute', top: 2, transition: 'left 0.2s',
            left: autoTrading ? 22 : 2,
            width: 16, height: 16, borderRadius: 8,
            background: autoTrading ? 'var(--green)' : 'var(--text3)',
            boxShadow: autoTrading ? '0 0 8px var(--green)' : 'none'
          }} />
        </div>
      </div>

      {/* Strategy select */}
      <select value={activeStrategy} onChange={e => setActiveStrategy(e.target.value)} style={{
        flex: 1, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8,
        color: 'var(--text)', padding: '5px 8px', fontSize: 11, fontFamily: 'DM Sans', outline: 'none',
        minWidth: 0
      }}>
        {Object.entries(strategies).map(([k, s]) => (
          <option key={k} value={k}>{s.name}</option>
        ))}
      </select>

      {/* Net P&L */}
      <div className="mono" style={{ fontSize: 12, fontWeight: 700, color: totalPnl >= 0 ? 'var(--green)' : 'var(--red)', whiteSpace: 'nowrap', flexShrink: 0 }}>
        {totalPnl >= 0 ? '+' : ''}₹{Math.abs(totalPnl).toFixed(0)}
      </div>
    </div>
  );
}
