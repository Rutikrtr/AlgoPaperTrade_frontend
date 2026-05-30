'use client';
import { useState, useEffect } from 'react';

function fmt(n) { return typeof n === 'number' ? n.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : '—'; }

export default function Header({ indices, capital, totalPnl, connected, autoTrading }) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  const marketOpen = (() => {
    const now = new Date();
    const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const h = ist.getHours(), m = ist.getMinutes(), day = ist.getDay();
    if (day === 0 || day === 6) return false;
    const mins = h * 60 + m;
    return mins >= 555 && mins <= 930; // 9:15 to 15:30
  })();

  return (
    <div className="header">
      {/* Top bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 6,
              background: 'linear-gradient(135deg, #00d68f, #00bcd4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 700, fontFamily: 'Syne, sans-serif', color: '#080c0f'
            }}>AT</div>
            <span className="display" style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.5px', color: 'var(--text)' }}>AlgoTrade<span style={{ color: 'var(--green)' }}>.IN</span></span>
          </div>
          <span style={{
            fontSize: 9, padding: '2px 6px', borderRadius: 4,
            background: marketOpen ? 'rgba(0,214,143,0.15)' : 'rgba(255,69,96,0.15)',
            color: marketOpen ? 'var(--green)' : 'var(--red)',
            border: `1px solid ${marketOpen ? 'rgba(0,214,143,0.3)' : 'rgba(255,69,96,0.3)'}`,
            fontFamily: 'JetBrains Mono, monospace', fontWeight: 500
          }}>{marketOpen ? 'MARKET OPEN' : 'MARKET CLOSED'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {autoTrading && (
            <span style={{
              fontSize: 9, padding: '2px 6px', borderRadius: 4,
              background: 'rgba(0,214,143,0.2)', color: 'var(--green2)',
              border: '1px solid rgba(0,214,143,0.4)', fontFamily: 'JetBrains Mono',
              animation: 'pulse-green 2s infinite'
            }}>AUTO ON</span>
          )}
          <div style={{ textAlign: 'right' }}>
            <div className="mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
              ₹{fmt(capital + totalPnl)}
            </div>
            <div className="mono" style={{ fontSize: 10, color: totalPnl >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {totalPnl >= 0 ? '+' : ''}₹{fmt(totalPnl)}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="mono" style={{ fontSize: 11, color: 'var(--text2)' }}>{time} IST</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: connected ? 'var(--green)' : 'var(--red)',
                boxShadow: connected ? '0 0 6px var(--green)' : 'none'
              }} />
              <span style={{ fontSize: 9, color: 'var(--text3)', fontFamily: 'JetBrains Mono' }}>{connected ? 'LIVE' : 'CONN...'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Index ticker */}
      <div className="index-ticker">
        {Object.entries(indices).map(([name, data]) => {
          const isVix = name === 'INDIA VIX';
          const val = isVix ? data.value.toFixed(2) : fmt(Math.round(data.value));
          const chg = (data.change || (Math.random() - 0.49) * 0.5).toFixed(2);
          const up = parseFloat(chg) >= 0;
          return (
            <div key={name} style={{
              flexShrink: 0, padding: '6px 14px',
              borderRight: '1px solid var(--border)',
              minWidth: 120
            }}>
              <div style={{ fontSize: 9, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: 2 }}>{name}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
                <span className="mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{val}</span>
                <span className="mono" style={{ fontSize: 9, color: up ? 'var(--green)' : 'var(--red)' }}>{up ? '+' : ''}{chg}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
