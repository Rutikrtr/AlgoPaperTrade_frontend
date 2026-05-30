'use client';
import { useState } from 'react';

export default function OrdersTab({ orders }) {
  const [filter, setFilter] = useState('ALL');

  const typeMap = {
    MARKET: { label: 'MKT', color: 'var(--blue)' },
    SL_HIT: { label: 'SL', color: 'var(--red)' },
    TARGET_HIT: { label: 'TGT', color: 'var(--green)' },
    MANUAL_EXIT: { label: 'MAN', color: 'var(--amber)' },
  };
  const sideMap = {
    BUY: { label: 'BUY', color: 'var(--green)', bg: 'rgba(0,214,143,0.15)', border: 'rgba(0,214,143,0.3)' },
    SELL: { label: 'SELL', color: 'var(--red)', bg: 'rgba(255,69,96,0.15)', border: 'rgba(255,69,96,0.3)' },
  };

  const filters = ['ALL', 'BUY', 'SELL', 'SL_HIT', 'TARGET_HIT'];
  const filtered = filter === 'ALL' ? orders : orders.filter(o => o.side === filter || o.type === filter);

  const totalPnl = orders.reduce((s, o) => s + (o.pnl || 0), 0);
  const wins = orders.filter(o => (o.pnl || 0) > 0).length;

  return (
    <div style={{ padding: '12px 12px 80px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        {[
          { label: 'TOTAL ORDERS', value: orders.length },
          { label: 'WIN RATE', value: orders.length ? ((wins / orders.length) * 100).toFixed(0) + '%' : '—' },
          { label: 'NET P&L', value: `${totalPnl >= 0 ? '+' : ''}₹${Math.abs(totalPnl).toFixed(0)}`, color: totalPnl >= 0 ? 'var(--green)' : 'var(--red)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ padding: '10px 10px' }}>
            <div style={{ fontSize: 8, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: 3 }}>{label}</div>
            <div className="mono" style={{ fontSize: 14, fontWeight: 700, color: color || 'var(--text)' }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 5, overflow: 'auto', scrollbarWidth: 'none' }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            flexShrink: 0, padding: '5px 10px', borderRadius: 7, cursor: 'pointer', fontSize: 9,
            background: filter === f ? 'rgba(0,214,143,0.15)' : 'var(--bg1)',
            border: `1px solid ${filter === f ? 'rgba(0,214,143,0.4)' : 'var(--border)'}`,
            color: filter === f ? 'var(--green)' : 'var(--text3)', fontFamily: 'JetBrains Mono'
          }}>{f.replace('_', ' ')}</button>
        ))}
      </div>

      {/* Order list */}
      {filtered.length === 0 ? (
        <div className="card" style={{ padding: 24, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>No orders yet.</div>
      ) : (
        filtered.map(order => {
          const side = sideMap[order.side] || sideMap.BUY;
          const type = typeMap[order.type] || { label: order.type, color: 'var(--text3)' };
          const time = new Date(order.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
          const date = new Date(order.time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

          return (
            <div key={order.id} className="card fade-in" style={{ padding: '10px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {/* Side badge */}
                <span style={{
                  flexShrink: 0, fontSize: 10, padding: '3px 8px', borderRadius: 5, fontFamily: 'JetBrains Mono', fontWeight: 700,
                  background: side.bg, border: `1px solid ${side.border}`, color: side.color
                }}>{side.label}</span>

                {/* Main info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 2 }}>
                    <span style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{order.sym}</span>
                    <span style={{
                      fontSize: 8, padding: '1px 5px', borderRadius: 3, fontFamily: 'JetBrains Mono',
                      color: type.color, border: `1px solid ${type.color}33`, background: `${type.color}15`
                    }}>{type.label}</span>
                    <span style={{ fontSize: 9, color: 'var(--text3)', fontFamily: 'JetBrains Mono' }}>
                      {order.strategy?.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <span className="mono" style={{ fontSize: 10, color: 'var(--text2)' }}>₹{order.price} × {order.qty}</span>
                    <span className="mono" style={{ fontSize: 9, color: 'var(--text3)' }}>{date} {time}</span>
                  </div>
                </div>

                {/* P&L */}
                {order.pnl !== 0 && order.pnl !== undefined && (
                  <div className="mono" style={{ fontSize: 12, fontWeight: 700, color: order.pnl > 0 ? 'var(--green)' : order.pnl < 0 ? 'var(--red)' : 'var(--text3)', textAlign: 'right', flexShrink: 0 }}>
                    {order.pnl > 0 ? '+' : ''}₹{order.pnl?.toFixed(0)}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
