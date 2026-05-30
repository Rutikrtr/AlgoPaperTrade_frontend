'use client';
import { useState, useEffect, useRef } from 'react';

function SignalBadge({ signal, strength }) {
  const cls = { BUY: 'badge-buy', SELL: 'badge-sell', WATCH: 'badge-watch', NEUTRAL: 'badge-neutral' }[signal] || 'badge-neutral';
  return (
    <span className={cls} style={{ fontSize: 10, padding: '2px 7px', borderRadius: 4, fontFamily: 'JetBrains Mono', fontWeight: 600 }}>
      {signal}
    </span>
  );
}

function MiniChart({ candles }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !candles?.length) return;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const closes = candles.map(c => c.c);
    const min = Math.min(...closes), max = Math.max(...closes);
    const range = max - min || 1;
    const pts = closes.map((v, i) => [i / (closes.length - 1) * w, h - ((v - min) / range) * h]);
    const isUp = closes[closes.length - 1] >= closes[0];
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, isUp ? 'rgba(0,214,143,0.4)' : 'rgba(255,69,96,0.4)');
    grad.addColorStop(1, isUp ? '#00d68f' : '#ff4560');
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    pts.forEach(p => ctx.lineTo(p[0], p[1]));
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [candles]);
  return <canvas ref={ref} width={80} height={32} style={{ display: 'block' }} />;
}

export default function ChartTab({ stocks, history, signals, strategies, activeStrategy, setActiveStrategy, placeOrder }) {
  const [selectedSym, setSelectedSym] = useState('RELIANCE');
  const [chartType, setChartType] = useState('candle');
  const canvasRef = useRef(null);

  const stockList = Object.keys(stocks);
  const candles = history[selectedSym] || [];
  const stock = stocks[selectedSym] || {};

  // Draw chart
  useEffect(() => {
    if (!canvasRef.current || !candles.length) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(30,45,61,0.6)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 5; i++) {
      ctx.beginPath(); ctx.moveTo(0, H * i / 5); ctx.lineTo(W, H * i / 5); ctx.stroke();
    }
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo(W * i / 8, 0); ctx.lineTo(W * i / 8, H); ctx.stroke();
    }

    const slice = candles.slice(-80);
    const highs = slice.map(c => c.h), lows = slice.map(c => c.l);
    const maxP = Math.max(...highs), minP = Math.min(...lows);
    const range = maxP - minP || 1;
    const pad = 6;

    const toY = (p) => H - pad - ((p - minP) / range) * (H - pad * 2);
    const barW = Math.max(2, (W - 10) / slice.length - 1);

    if (chartType === 'candle') {
      slice.forEach((c, i) => {
        const x = 5 + i * ((W - 10) / slice.length);
        const up = c.c >= c.o;
        const color = up ? '#00d68f' : '#ff4560';
        ctx.strokeStyle = color;
        ctx.fillStyle = up ? 'rgba(0,214,143,0.7)' : 'rgba(255,69,96,0.7)';
        ctx.lineWidth = 0.8;
        // Wick
        ctx.beginPath();
        ctx.moveTo(x + barW / 2, toY(c.h));
        ctx.lineTo(x + barW / 2, toY(c.l));
        ctx.stroke();
        // Body
        const yO = toY(c.o), yC = toY(c.c);
        const bodyH = Math.abs(yO - yC) || 1;
        ctx.fillRect(x, Math.min(yO, yC), barW, bodyH);
      });
    } else {
      const closes = slice.map(c => c.c);
      const isUp = closes[closes.length - 1] >= closes[0];
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, isUp ? 'rgba(0,214,143,0.15)' : 'rgba(255,69,96,0.15)');
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.moveTo(5, toY(closes[0]));
      closes.forEach((p, i) => { ctx.lineTo(5 + i * ((W - 10) / slice.length), toY(p)); });
      ctx.lineTo(W - 5, H); ctx.lineTo(5, H); ctx.closePath();
      ctx.fillStyle = grad; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5, toY(closes[0]));
      closes.forEach((p, i) => ctx.lineTo(5 + i * ((W - 10) / slice.length), toY(p)));
      ctx.strokeStyle = isUp ? '#00d68f' : '#ff4560';
      ctx.lineWidth = 2; ctx.stroke();
    }

    // Current price line
    const last = candles[candles.length - 1]?.c;
    if (last) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(0,214,143,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, toY(last)); ctx.lineTo(W, toY(last)); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'var(--bg2)';
      ctx.fillRect(W - 72, toY(last) - 9, 68, 16);
      ctx.fillStyle = '#00d68f';
      ctx.font = '10px JetBrains Mono';
      ctx.textAlign = 'right';
      ctx.fillText(last.toFixed(2), W - 5, toY(last) + 4);
    }
  }, [candles, chartType]);

  const strat = strategies[activeStrategy];
  const sig = signals[selectedSym]?.[activeStrategy];

  return (
    <div style={{ padding: '12px 12px 80px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Stock selector */}
      <div style={{ overflow: 'auto', scrollbarWidth: 'none', paddingBottom: 4 }}>
        <div style={{ display: 'flex', gap: 6, width: 'max-content' }}>
          {stockList.map(sym => {
            const s = stocks[sym];
            const up = (s?.change || 0) >= 0;
            return (
              <button key={sym} onClick={() => setSelectedSym(sym)} style={{
                background: selectedSym === sym ? 'rgba(0,214,143,0.15)' : 'var(--bg1)',
                border: `1px solid ${selectedSym === sym ? 'rgba(0,214,143,0.4)' : 'var(--border)'}`,
                borderRadius: 8, padding: '6px 10px', cursor: 'pointer',
                color: selectedSym === sym ? 'var(--green)' : 'var(--text2)', whiteSpace: 'nowrap'
              }}>
                <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 600 }}>{sym}</div>
                <div style={{ fontSize: 9, color: up ? 'var(--green)' : 'var(--red)', fontFamily: 'JetBrains Mono', marginTop: 1 }}>
                  {up ? '+' : ''}{(s?.change || 0).toFixed(2)}%
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price header */}
      <div className="card" style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="display" style={{ fontSize: 13, fontWeight: 700, color: 'var(--text2)', marginBottom: 2 }}>{selectedSym} <span style={{ fontSize: 10, color: 'var(--text3)' }}>NSE</span></div>
            <div className="mono" style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>₹{(stock.price || 0).toFixed(2)}</div>
            <div className="mono" style={{ fontSize: 11, color: (stock.change || 0) >= 0 ? 'var(--green)' : 'var(--red)', marginTop: 2 }}>
              {(stock.change || 0) >= 0 ? '▲' : '▼'} {Math.abs(stock.change || 0).toFixed(2)}%
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => placeOrder(selectedSym, 'BUY')} style={{
              background: 'rgba(0,214,143,0.15)', border: '1px solid rgba(0,214,143,0.4)',
              borderRadius: 8, padding: '8px 16px', color: 'var(--green)', fontFamily: 'Syne', fontSize: 12, fontWeight: 700, cursor: 'pointer'
            }}>BUY</button>
            <button onClick={() => placeOrder(selectedSym, 'SELL')} style={{
              background: 'rgba(255,69,96,0.15)', border: '1px solid rgba(255,69,96,0.4)',
              borderRadius: 8, padding: '8px 16px', color: 'var(--red)', fontFamily: 'Syne', fontSize: 12, fontWeight: 700, cursor: 'pointer'
            }}>SELL</button>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontFamily: 'Syne', fontSize: 12, fontWeight: 600, color: 'var(--text2)' }}>1M Chart</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {['candle', 'line'].map(t => (
              <button key={t} onClick={() => setChartType(t)} style={{
                background: chartType === t ? 'rgba(0,214,143,0.15)' : 'transparent',
                border: `1px solid ${chartType === t ? 'rgba(0,214,143,0.4)' : 'var(--border)'}`,
                borderRadius: 5, padding: '2px 8px', color: chartType === t ? 'var(--green)' : 'var(--text3)',
                fontSize: 10, cursor: 'pointer', fontFamily: 'JetBrains Mono', textTransform: 'uppercase'
              }}>{t}</button>
            ))}
          </div>
        </div>
        <canvas ref={canvasRef} width={360} height={200} style={{ width: '100%', height: 200 }} />
      </div>

      {/* Strategy selector */}
      <div className="card" style={{ padding: '12px 14px' }}>
        <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: 8 }}>ACTIVE STRATEGY</div>
        <select value={activeStrategy} onChange={e => setActiveStrategy(e.target.value)} style={{
          width: '100%', background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 8,
          color: 'var(--text)', padding: '8px 10px', fontSize: 13, fontFamily: 'DM Sans', outline: 'none'
        }}>
          {Object.entries(strategies).map(([k, s]) => (
            <option key={k} value={k}>{s.name} — SL {s.sl}% / TGT {s.target}%</option>
          ))}
        </select>
        {strat && (
          <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text3)' }}>{strat.description}</div>
        )}
      </div>

      {/* All strategy signals for selected stock */}
      <div className="card" style={{ padding: '12px 14px' }}>
        <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'JetBrains Mono', marginBottom: 10 }}>ALL STRATEGY SIGNALS — {selectedSym}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {Object.entries(strategies).map(([k, s]) => {
            const res = signals[selectedSym]?.[k];
            if (!res) return null;
            return (
              <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: 'var(--text)', fontFamily: 'DM Sans', marginBottom: 3 }}>{s.name}</div>
                  <div className="strength-bar" style={{ flex: 1 }}>
                    <div style={{
                      height: '100%', width: `${res.strength || 0}%`, borderRadius: 2,
                      background: { BUY: 'linear-gradient(90deg,#00d68f,#00bcd4)', SELL: 'linear-gradient(90deg,#ff4560,#ff8a65)', WATCH: 'linear-gradient(90deg,#ffb547,#ffd54f)', NEUTRAL: 'var(--border2)' }[res.signal] || 'var(--border2)',
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                </div>
                <SignalBadge signal={res.signal} />
                <span className="mono" style={{ fontSize: 9, color: 'var(--text3)', minWidth: 24, textAlign: 'right' }}>{res.strength || 0}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
