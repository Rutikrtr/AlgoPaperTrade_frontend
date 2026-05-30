'use client';

function fmt(n) { return typeof n === 'number' ? n.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : '0.00'; }

export default function PortfolioTab({ positions, capital, totalPnl, squareOff }) {
  const posList = Object.values(positions);
  const invested = posList.reduce((s, p) => s + p.entry * p.qty, 0);
  const current = posList.reduce((s, p) => s + p.ltp * p.qty, 0);
  const netWorth = capital + current;

  return (
    <div style={{ padding: '12px 12px 80px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {[
          { label: 'NET WORTH', value: `₹${fmt(netWorth)}`, color: 'var(--text)' },
          { label: 'AVAILABLE', value: `₹${fmt(capital)}`, color: 'var(--cyan)' },
          { label: 'INVESTED', value: `₹${fmt(invested)}`, color: 'var(--amber)' },
          { label: 'P&L TODAY', value: `${totalPnl >= 0 ? '+' : ''}₹${fmt(totalPnl)}`, color: totalPnl >= 0 ? 'var(--green)' : 'var(--red)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ padding: '10px 12px' }}>
            <div style={{ fontSize: 9, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: 4 }}>{label}</div>
            <div className="mono" style={{ fontSize: 14, fontWeight: 600, color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* P&L bar */}
      {invested > 0 && (
        <div className="card" style={{ padding: '12px 14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'JetBrains Mono' }}>RETURN</span>
            <span className="mono" style={{ fontSize: 10, color: totalPnl >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {((totalPnl / 200000) * 100).toFixed(2)}%
            </span>
          </div>
          <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 2, transition: 'width 0.5s',
              width: `${Math.min(100, Math.abs(totalPnl / 200000) * 100 * 10)}%`,
              background: totalPnl >= 0 ? 'linear-gradient(90deg, var(--green), var(--cyan))' : 'linear-gradient(90deg, var(--red), #ff8a65)'
            }} />
          </div>
        </div>
      )}

      {/* Open Positions */}
      <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: -4 }}>
        OPEN POSITIONS ({posList.length})
      </div>

      {posList.length === 0 ? (
        <div className="card" style={{ padding: 24, textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>
          No open positions.<br />
          <span style={{ fontSize: 11, marginTop: 4, display: 'block' }}>Enable Auto Trading or place manual orders.</span>
        </div>
      ) : (
        posList.map(pos => {
          const pnlPct = ((pos.ltp - pos.entry) / pos.entry) * 100 * (pos.side === 'SELL' ? -1 : 1);
          const up = pos.pnl >= 0;
          const slDist = ((Math.abs(pos.ltp - pos.sl) / pos.ltp) * 100).toFixed(2);
          const tgtDist = ((Math.abs(pos.target - pos.ltp) / pos.ltp) * 100).toFixed(2);
          const progress = Math.min(100, Math.max(0,
            pos.side === 'BUY'
              ? ((pos.ltp - pos.entry) / (pos.target - pos.entry)) * 100
              : ((pos.entry - pos.ltp) / (pos.entry - pos.target)) * 100
          ));

          return (
            <div key={pos.sym} className="card" style={{ padding: '12px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <span className="display" style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{pos.sym}</span>
                    <span style={{
                      fontSize: 9, padding: '2px 6px', borderRadius: 4, fontFamily: 'JetBrains Mono', fontWeight: 700,
                      background: pos.side === 'BUY' ? 'rgba(0,214,143,0.15)' : 'rgba(255,69,96,0.15)',
                      color: pos.side === 'BUY' ? 'var(--green)' : 'var(--red)',
                      border: `1px solid ${pos.side === 'BUY' ? 'rgba(0,214,143,0.3)' : 'rgba(255,69,96,0.3)'}`
                    }}>{pos.side}</span>
                    <span style={{ fontSize: 9, color: 'var(--text3)', fontFamily: 'JetBrains Mono' }}>{pos.strategy?.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--text3)' }}>
                    Qty: {pos.qty} · Entry: ₹{pos.entry?.toFixed(2)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>₹{pos.ltp?.toFixed(2)}</div>
                  <div className="mono" style={{ fontSize: 11, color: up ? 'var(--green)' : 'var(--red)' }}>
                    {up ? '+' : ''}₹{(pos.pnl || 0).toFixed(2)} ({pnlPct.toFixed(2)}%)
                  </div>
                </div>
              </div>

              {/* SL / Target progress */}
              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 9, color: 'var(--red)', fontFamily: 'JetBrains Mono' }}>SL ₹{pos.sl?.toFixed(0)} ({slDist}% away)</span>
                  <span style={{ fontSize: 9, color: 'var(--green)', fontFamily: 'JetBrains Mono' }}>TGT ₹{pos.target?.toFixed(0)} ({tgtDist}% away)</span>
                </div>
                <div style={{ height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 2, transition: 'width 0.5s',
                    width: `${progress}%`,
                    background: up ? 'linear-gradient(90deg, var(--amber), var(--green))' : 'linear-gradient(90deg, var(--border2), var(--red))'
                  }} />
                </div>
              </div>

              <button onClick={() => squareOff(pos.sym)} style={{
                width: '100%', padding: '8px', borderRadius: 8, cursor: 'pointer', fontSize: 12,
                fontFamily: 'Syne', fontWeight: 600,
                background: 'rgba(255,69,96,0.1)', border: '1px solid rgba(255,69,96,0.3)', color: 'var(--red)'
              }}>Square Off</button>
            </div>
          );
        })
      )}
    </div>
  );
}
