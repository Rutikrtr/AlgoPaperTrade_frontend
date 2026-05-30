'use client';
import { useState } from 'react';
import { useTradeStore } from './hooks/useTradeStore';
import Header from './components/Header';
import Toasts from './components/Toasts';
import ChartTab from './components/ChartTab';
import WatchlistTab from './components/WatchlistTab';
import PortfolioTab from './components/PortfolioTab';
import OrdersTab from './components/OrdersTab';
import BacktestTab from './components/BacktestTab';
import ControlPanel from './components/ControlPanel';

const TABS = [
  { id: 'chart',     icon: '📈', label: 'Chart' },
  { id: 'watchlist', icon: '👁', label: 'Watch' },
  { id: 'portfolio', icon: '💼', label: 'Portfolio' },
  { id: 'orders',    icon: '📋', label: 'Orders' },
  { id: 'backtest',  icon: '🧪', label: 'Backtest' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('chart');
  const store = useTradeStore();

  return (
    <div className="terminal-bg" style={{ minHeight: '100dvh', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <Header
        indices={store.indices}
        capital={store.capital}
        totalPnl={store.totalPnl}
        connected={store.connected}
        autoTrading={store.autoTrading}
      />
      <Toasts notifications={store.notifications} />

      {/* Tab content */}
      <div style={{ paddingTop: 0 }}>
        {activeTab === 'chart' && (
          <ChartTab
            stocks={store.stocks}
            history={store.history}
            signals={store.signals}
            strategies={store.strategies}
            activeStrategy={store.activeStrategy}
            setActiveStrategy={store.setActiveStrategy}
            placeOrder={store.placeOrder}
          />
        )}
        {activeTab === 'watchlist' && (
          <WatchlistTab
            stocks={store.stocks}
            signals={store.signals}
            activeStrategy={store.activeStrategy}
            placeOrder={store.placeOrder}
          />
        )}
        {activeTab === 'portfolio' && (
          <PortfolioTab
            positions={store.positions}
            capital={store.capital}
            totalPnl={store.totalPnl}
            squareOff={store.squareOff}
          />
        )}
        {activeTab === 'orders' && (
          <OrdersTab orders={store.orders} />
        )}
        {activeTab === 'backtest' && (
          <BacktestTab
            stocks={store.stocks}
            strategies={store.strategies}
            runBacktest={store.runBacktest}
          />
        )}
      </div>

      {/* Floating auto-trade control bar */}
      <ControlPanel
        autoTrading={store.autoTrading}
        setAutoTrading={store.setAutoTrading}
        activeStrategy={store.activeStrategy}
        setActiveStrategy={store.setActiveStrategy}
        strategies={store.strategies}
        capital={store.capital}
        totalPnl={store.totalPnl}
      />

      {/* Bottom tab bar */}
      <div className="tab-bar">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            <span style={{ fontSize: 18 }}>{tab.icon}</span>
            <span style={{
              fontSize: 9, fontFamily: 'JetBrains Mono', fontWeight: activeTab === tab.id ? 600 : 400,
              letterSpacing: '0.5px'
            }}>{tab.label}</span>
            {activeTab === tab.id && (
              <div style={{ width: 16, height: 2, borderRadius: 1, background: 'var(--green)', marginTop: 1 }} />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
