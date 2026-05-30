'use client';
import { useState } from 'react';

function SignalBadge({ signal }) {
  const map = { BUY: 'badge-buy', SELL: 'badge-sell', WATCH: 'badge-watch', NEUTRAL: 'badge-neutral' };
  return <span className={map[signal] || 'badge-neutral'} style={{ fontSize: 9, padding: '1px 6px', borderRadius: 4, fontFamily: 'JetBrains Mono', fontWeight: 600 }}>{signal}</span>;
}

export default function WatchlistTab({ stocks, signals, activeStrategy, placeOrder }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('alpha');

  let list = Object.entries(stocks)
    .filter(([sym]) => sym.toLowerCase().includes(search.toLowerCase()))
    .map(([sym, data]) => ({
      sym, ...data,
      signal: signals[sym]?.[activeStrategy] || { signal: 'NEUTRAL', strength: 0 }
    }));

  if (sortBy === 'gain') list.sort((a, b) => (b.change || 0) - (a.change || 0));
  else if (sortBy === 'loss') list.sort((a, b) => (a.change || 0) - (b.change || 0));
  else if (sortBy === 'signal') list.sort((a, b) => (b.signal?.strength || 0) - (a.signal?.strength || 0));
  else list.sort((a, b) => a.sym.localeCompare(b.sym));

  return (
    <div style={{ padding: '12px 12px 80px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Search */}
      <div style={{ position: 'relative' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search stocks..."
          style={{
            width: '100%', background: 'var(--bg1)', border: '1px solid var(--border)', borderRadius: 10,
            padding: '10px 14px 10px 36px', color: 'var(--text)', fontSize: 13, outline: 'none',
            fontFamily: 'DM Sans'
          }}
        />
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontSize: 14 }}>🔍</span>
      </div>

      {/* Sort */}
      <div style={{ display: 'flex', gap: 6 }}>
        {[['alpha', 'A-Z'], ['gain', '▲ Gain'], ['loss', '▼ Loss'], ['signal', 'Signal']].map(([v, l]) => (
          <button key={v} onClick={() => setSortBy(v)} style={{
            flex: 1, padding: '5px 0', borderRadius: 7, fontSize: 10, cursor: 'pointer',
            background: sortBy === v ? 'rgba(0,214,143,0.15)' : 'var(--bg1)',
            border: `1px solid ${sortBy === v ? 'rgba(0,214,143,0.4)' : 'var(--border)'}`,
            color: sortBy === v ? 'var(--green)' : 'var(--text3)', fontFamily: 'JetBrains Mono'
          }}>{l}</button>
        ))}
      </div>

      {/* Stock rows */}
      {list.map(({ sym, price, change, volume, signal }) => {
        const up = (change || 0) >= 0;
        return (
          <div key={sym} className="card fade-in" style={{ padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* Logo / icon */}
              <div style={{
                width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                background: `linear-gradient(135deg, ${up ? 'rgba(0,214,143,0.2)' : 'rgba(255,69,96,0.2)'}, var(--bg2))`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, fontWeight: 700, fontFamily: 'Syne', color: up ? 'var(--green)' : 'var(--red)'
              }}>{sym.slice(0, 3)}</div>

              {/* Name + signal */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                  <span style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{sym}</span>
                  <SignalBadge signal={signal?.signal} />
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'JetBrains Mono' }}>
                    Vol: {volume ? (volume / 1000).toFixed(0) + 'K' : '—'}
                  </span>
                  <div style={{ flex: 1, height: 2, background: 'var(--border)', borderRadius: 1, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', width: `${signal?.strength || 0}%`,
                      background: { BUY: 'var(--green)', SELL: 'var(--red)', WATCH: 'var(--amber)' }[signal?.signal] || 'var(--border2)',
                      transition: 'width 0.5s'
                    }} />
                  </div>
                  <span style={{ fontSize: 9, color: 'var(--text3)', fontFamily: 'JetBrains Mono' }}>{signal?.strength || 0}%</span>
                </div>
              </div>

              {/* Price */}
              <div style={{ textAlign: 'right', marginRight: 8 }}>
                <div className="mono" style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>₹{price?.toFixed(2)}</div>
                <div className="mono" style={{ fontSize: 10, color: up ? 'var(--green)' : 'var(--red)' }}>
                  {up ? '+' : ''}{(change || 0).toFixed(2)}%
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <button onClick={() => placeOrder(sym, 'BUY')} style={{
                  padding: '3px 8px', borderRadius: 5, fontSize: 9, fontWeight: 700, cursor: 'pointer',
                  background: 'rgba(0,214,143,0.15)', border: '1px solid rgba(0,214,143,0.3)', color: 'var(--green)', fontFamily: 'Syne'
                }}>B</button>
                <button onClick={() => placeOrder(sym, 'SELL')} style={{
                  padding: '3px 8px', borderRadius: 5, fontSize: 9, fontWeight: 700, cursor: 'pointer',
                  background: 'rgba(255,69,96,0.15)', border: '1px solid rgba(255,69,96,0.3)', color: 'var(--red)', fontFamily: 'Syne'
                }}>S</button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
