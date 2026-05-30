'use client';
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function BacktestTab({ stocks, strategies, runBacktest }) {
  const [sym, setSym] = useState('RELIANCE');
  const [stratKey, setStratKey] = useState('RSI_REVERSAL');
  const [period, setPeriod] = useState('1M');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await runBacktest(sym, stratKey, period);
      setResult(res);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const metrics = result ? [
    { label: 'TOTAL TRADES', value: result.totalTrades, color: 'var(--text)' },
    { label: 'WIN RATE', value: result.winRate + '%', color: parseFloat(result.winRate) >= 50 ? 'var(--green)' : 'var(--red)' },
    { label: 'WINS', value: result.wins, color: 'var(--green)' },
    { label: 'LOSSES', value: result.losses, color: 'var(--red)' },
    { label: 'NET P&L', value: `${parseFloat(result.totalPnl) >= 0 ? '+' : ''}₹${parseFloat(result.totalPnl).toFixed(0)}`, color: parseFloat(result.totalPnl) >= 0 ? 'var(--green)' : 'var(--red)' },
    { label: 'MAX DRAWDOWN', value: result.maxDrawdown + '%', color: parseFloat(result.maxDrawdown) < 10 ? 'var(--green)' : 'var(--amber)' },
    { label: 'SHARPE RATIO', value: parseFloat(result.sharpe).toFixed(2), color: parseFloat(result.sharpe) > 1 ? 'var(--green)' : 'var(--amber)' },
  ] : [];

  return (
    <div style={{ padding: '12px 12px 80px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="card" style={{ padding: '14px' }}>
        <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: 10 }}>BACKTEST CONFIGURATION</div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Symbol */}
          <div>
            <label style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'JetBrains Mono', display: 'block', marginBottom: 4 }}>SYMBOL</label>
            <select value={sym} onChange={e => setSym(e.target.value)} style={{
              width: '100%', background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 8,
              color: 'var(--text)', padding: '8px 10px', fontSize: 13, fontFamily: 'DM Sans', outline: 'none'
            }}>
              {Object.keys(stocks).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Strategy */}
          <div>
            <label style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'JetBrains Mono', display: 'block', marginBottom: 4 }}>STRATEGY</label>
            <select value={stratKey} onChange={e => setStratKey(e.target.value)} style={{
              width: '100%', background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 8,
              color: 'var(--text)', padding: '8px 10px', fontSize: 13, fontFamily: 'DM Sans', outline: 'none'
            }}>
              {Object.entries(strategies).map(([k, s]) => <option key={k} value={k}>{s.name}</option>)}
            </select>
          </div>

          {/* Period */}
          <div>
            <label style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'JetBrains Mono', display: 'block', marginBottom: 4 }}>PERIOD</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {['1W', '1M', '3M'].map(p => (
                <button key={p} onClick={() => setPeriod(p)} style={{
                  flex: 1, padding: '8px', borderRadius: 8, cursor: 'pointer', fontSize: 12,
                  background: period === p ? 'rgba(0,214,143,0.15)' : 'var(--bg2)',
                  border: `1px solid ${period === p ? 'rgba(0,214,143,0.4)' : 'var(--border)'}`,
                  color: period === p ? 'var(--green)' : 'var(--text2)', fontFamily: 'Syne', fontWeight: 600
                }}>{p}</button>
              ))}
            </div>
          </div>

          <button onClick={run} disabled={loading} style={{
            padding: '12px', borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer', fontSize: 14,
            fontFamily: 'Syne', fontWeight: 700, letterSpacing: '0.5px',
            background: loading ? 'var(--bg3)' : 'linear-gradient(135deg, rgba(0,214,143,0.3), rgba(0,188,212,0.2))',
            border: '1px solid rgba(0,214,143,0.4)', color: loading ? 'var(--text3)' : 'var(--green)',
          }}>
            {loading ? '⟳ Running Backtest...' : '▶ Run Backtest'}
          </button>
        </div>
      </div>

      {result && (
        <>
          {/* Metrics grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {metrics.map(({ label, value, color }) => (
              <div key={label} className="card" style={{ padding: '10px 12px' }}>
                <div style={{ fontSize: 8, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: 3 }}>{label}</div>
                <div className="mono" style={{ fontSize: 16, fontWeight: 700, color }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Equity curve */}
          {result.equity?.length > 2 && (
            <div className="card" style={{ padding: '12px 14px' }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: 10 }}>EQUITY CURVE</div>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={result.equity}>
                  <XAxis dataKey="t" hide />
                  <YAxis hide domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 11 }}
                    formatter={v => [`₹${v.toFixed(0)}`, 'Capital']}
                    labelFormatter={() => ''}
                  />
                  <ReferenceLine y={100000} stroke="var(--border2)" strokeDasharray="4 4" />
                  <Line type="monotone" dataKey="v" stroke="#00d68f" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
