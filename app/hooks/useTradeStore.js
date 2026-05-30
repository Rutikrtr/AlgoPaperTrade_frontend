'use client';
import { useState, useEffect, useRef, useCallback } from 'react';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function useTradeStore() {
  const [connected, setConnected] = useState(false);
  const [stocks, setStocks] = useState({});
  const [indices, setIndices] = useState({});
  const [positions, setPositions] = useState({});
  const [orders, setOrders] = useState([]);
  const [capital, setCapital] = useState(200000);
  const [autoTrading, setAutoTradingState] = useState(false);
  const [activeStrategy, setActiveStrategyState] = useState('RSI_REVERSAL');
  const [strategies, setStrategies] = useState({});
  const [signals, setSignals] = useState({});
  const [history, setHistory] = useState({});
  const [notifications, setNotifications] = useState([]);
  const wsRef = useRef(null);
  const notifIdRef = useRef(0);

  const addNotif = useCallback((msg) => {
    const id = ++notifIdRef.current;
    setNotifications(prev => [{ id, msg, ts: Date.now() }, ...prev.slice(0, 4)]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  }, []);

  // Fetch initial state
  useEffect(() => {
    fetch(`${API_URL}/api/state`)
      .then(r => r.json())
      .then(data => {
        setStocks(data.stocks || {});
        setIndices(data.indices || {});
        setPositions(data.positions || {});
        setOrders(data.orders || []);
        setCapital(data.capital || 200000);
        setAutoTradingState(data.autoTrading || false);
        setActiveStrategyState(data.activeStrategy || 'RSI_REVERSAL');
        setStrategies(data.strategies || {});
        setSignals(data.signals || {});
        setHistory(data.history || {});
      })
      .catch(console.error);
  }, []);

  // WebSocket
  useEffect(() => {
    const connect = () => {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);
      ws.onclose = () => {
        setConnected(false);
        setTimeout(connect, 2000);
      };
      ws.onerror = () => ws.close();

      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        switch (data.type) {
          case 'PRICE_UPDATE':
            setStocks(prev => {
              const next = { ...prev };
              Object.entries(data.stocks).forEach(([sym, upd]) => {
                if (next[sym]) next[sym] = { ...next[sym], ...upd };
              });
              return next;
            });
            setIndices(data.indices || {});
            break;
          case 'POSITIONS_UPDATE':
            setPositions(data.positions || {});
            setCapital(data.capital || 200000);
            break;
          case 'ORDER_FILLED':
            setOrders(prev => [data.order, ...prev.slice(0, 99)]);
            if (data.notification) addNotif(data.notification);
            break;
          case 'SETTINGS_UPDATE':
            setAutoTradingState(data.autoTrading);
            setActiveStrategyState(data.activeStrategy);
            break;
        }
      };
    };
    connect();
    return () => wsRef.current?.close();
  }, [addNotif]);

  const placeOrder = useCallback(async (sym, side, qty = 1) => {
    const res = await fetch(`${API_URL}/api/order`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sym, side, qty, strategy: activeStrategy })
    });
    return res.json();
  }, [activeStrategy]);

  const squareOff = useCallback(async (sym) => {
    await fetch(`${API_URL}/api/squareoff`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sym })
    });
  }, []);

  const setAutoTrading = useCallback(async (val) => {
    await fetch(`${API_URL}/api/settings`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ autoTrading: val })
    });
    setAutoTradingState(val);
  }, []);

  const setActiveStrategy = useCallback(async (val) => {
    await fetch(`${API_URL}/api/settings`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activeStrategy: val })
    });
    setActiveStrategyState(val);
  }, []);

  const runBacktest = useCallback(async (sym, stratKey, period) => {
    const res = await fetch(`${API_URL}/api/backtest/${sym}/${stratKey}/${period}`);
    return res.json();
  }, []);

  const totalPnl = Object.values(positions).reduce((s, p) => s + (p.pnl || 0), 0);

  return {
    connected, stocks, indices, positions, orders, capital,
    autoTrading, activeStrategy, strategies, signals, history,
    notifications, totalPnl,
    placeOrder, squareOff, setAutoTrading, setActiveStrategy, runBacktest,
  };
}
