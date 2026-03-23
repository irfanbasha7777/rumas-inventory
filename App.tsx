import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  CandlestickChart,
  ChartNoAxesCombined,
  CircleDollarSign,
  Gauge,
  Layers3,
  ShieldCheck,
  Target,
} from 'lucide-react';

type AssetMode = 'Crypto' | 'Futures' | 'Indian Stocks';
type Direction = 'Long' | 'Short';

type JournalEntry = {
  id: number;
  date: string;
  setup: string;
  market: string;
  assetMode: AssetMode;
  direction: Direction;
  conviction: 'A+' | 'A' | 'B';
  status: 'Open' | 'Closed';
  entryPrice: number;
  stopLoss: number;
  targetPrice: number;
  quantity: number;
  lotSize?: number;
  marginUsed: number;
  capitalAtRiskPct: number;
  pnl: number;
  notes: string;
  thesis: string;
};

type FuturesPreset = {
  symbol: string;
  exchange: string;
  lotSize: number;
  marginPerLot: number;
  tickValue: number;
};

const futuresPresets: FuturesPreset[] = [
  { symbol: 'BTC Perp', exchange: 'Crypto', lotSize: 0.001, marginPerLot: 42, tickValue: 1 },
  { symbol: 'ETH Perp', exchange: 'Crypto', lotSize: 0.01, marginPerLot: 38, tickValue: 0.5 },
  { symbol: 'NIFTY', exchange: 'NSE', lotSize: 50, marginPerLot: 1450, tickValue: 0.25 },
  { symbol: 'BANKNIFTY', exchange: 'NSE', lotSize: 30, marginPerLot: 1880, tickValue: 0.25 },
  { symbol: 'CRUDEOIL', exchange: 'MCX', lotSize: 100, marginPerLot: 1240, tickValue: 1 },
];

const journalSeed: JournalEntry[] = [
  {
    id: 1,
    date: '2026-03-18',
    setup: 'Asia range reclaim',
    market: 'BTCUSDT',
    assetMode: 'Crypto',
    direction: 'Long',
    conviction: 'A+',
    status: 'Closed',
    entryPrice: 84520,
    stopLoss: 83680,
    targetPrice: 86200,
    quantity: 0.85,
    marginUsed: 8420,
    capitalAtRiskPct: 1.2,
    pnl: 1840,
    notes: 'Strong reclaim above VWAP with funding neutral and NY session expansion.',
    thesis: 'Momentum continuation after sweep + reclaim of prior day value area high.',
  },
  {
    id: 2,
    date: '2026-03-19',
    setup: 'Opening drive fade',
    market: 'NIFTY',
    assetMode: 'Futures',
    direction: 'Short',
    conviction: 'A',
    status: 'Closed',
    entryPrice: 22410,
    stopLoss: 22505,
    targetPrice: 22240,
    quantity: 100,
    lotSize: 50,
    marginUsed: 2900,
    capitalAtRiskPct: 0.9,
    pnl: 965,
    notes: 'Two lots sized off morning range high. Exit scaled near intraday support.',
    thesis: 'Auction failed to hold overnight premium, breadth weakened after first 15m.',
  },
  {
    id: 3,
    date: '2026-03-20',
    setup: 'Trend day continuation',
    market: 'ETH Perp',
    assetMode: 'Futures',
    direction: 'Long',
    conviction: 'A+',
    status: 'Open',
    entryPrice: 4820,
    stopLoss: 4740,
    targetPrice: 4965,
    quantity: 2.4,
    lotSize: 0.01,
    marginUsed: 912,
    capitalAtRiskPct: 0.8,
    pnl: 320,
    notes: 'Built into continuation after liquidation flush and reclaim above intraday VWAP.',
    thesis: 'High volume impulse from weekly demand with open interest rising.',
  },
  {
    id: 4,
    date: '2026-03-21',
    setup: 'Failed breakdown reversal',
    market: 'SOLUSDT',
    assetMode: 'Crypto',
    direction: 'Long',
    conviction: 'B',
    status: 'Closed',
    entryPrice: 188,
    stopLoss: 181,
    targetPrice: 201,
    quantity: 160,
    marginUsed: 3760,
    capitalAtRiskPct: 1.4,
    pnl: -440,
    notes: 'Entry was early; setup invalidated after reclaim lost on low timeframe close.',
    thesis: 'Expected squeeze through local highs but delta did not confirm.',
  },
];

const weeklyCurve = [
  { label: 'Mon', equity: 101200, exposure: 32 },
  { label: 'Tue', equity: 102040, exposure: 38 },
  { label: 'Wed', equity: 101860, exposure: 41 },
  { label: 'Thu', equity: 103420, exposure: 29 },
  { label: 'Fri', equity: 104180, exposure: 47 },
  { label: 'Sat', equity: 104760, exposure: 34 },
];

const performanceByPlaybook = [
  { name: 'Reclaims', winRate: 68, pnl: 4220 },
  { name: 'Trend Days', winRate: 74, pnl: 5380 },
  { name: 'Failed Breaks', winRate: 42, pnl: -360 },
  { name: 'Opening Drive', winRate: 61, pnl: 1890 },
];

const monthlyCalendar = [
  ['+1.8%', '+0.6%', '-0.3%', '+2.4%', '+0.9%', 'Flat', '+1.1%'],
  ['-0.4%', '+2.2%', '+1.6%', '-0.7%', '+0.5%', '+1.9%', '+0.4%'],
  ['+0.8%', '-0.2%', '+2.7%', '+0.6%', '+1.2%', '-0.5%', '+0.3%'],
  ['+1.5%', '+0.2%', 'Rest', '+0.7%', '-0.1%', '+1.4%', '+2.0%'],
];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value >= 1000 ? 0 : 2,
  }).format(value);

const formatCompact = (value: number) =>
  new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value);

const glassCard: React.CSSProperties = {
  background: 'linear-gradient(180deg, rgba(18,24,38,0.92), rgba(10,14,23,0.9))',
  border: '1px solid rgba(255,255,255,0.08)',
  boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
  borderRadius: 28,
  backdropFilter: 'blur(24px)',
};

const App: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>(journalSeed);
  const [portfolioCapital, setPortfolioCapital] = useState(125000);
  const [assetMode, setAssetMode] = useState<AssetMode>('Futures');
  const [selectedPreset, setSelectedPreset] = useState<FuturesPreset>(futuresPresets[0]);
  const [lotCount, setLotCount] = useState(2);
  const [form, setForm] = useState({
    market: 'BTC Perp',
    setup: 'Liquidity sweep + reclaim',
    direction: 'Long' as Direction,
    entryPrice: 84550,
    stopLoss: 83980,
    targetPrice: 86120,
    notes: 'Track execution quality, session bias, and hedge decision.',
  });

  const totalPnl = entries.reduce((sum, entry) => sum + entry.pnl, 0);
  const winRate = Math.round((entries.filter((entry) => entry.pnl > 0).length / entries.length) * 100);
  const totalMarginUsed = entries.reduce((sum, entry) => sum + entry.marginUsed, 0);
  const marginAvailable = Math.max(portfolioCapital - totalMarginUsed, 0);
  const marginUtilization = Math.round((totalMarginUsed / portfolioCapital) * 100);
  const futuresEntries = entries.filter((entry) => entry.assetMode === 'Futures');
  const avgRisk =
    entries.reduce((sum, entry) => sum + entry.capitalAtRiskPct, 0) / Math.max(entries.length, 1);

  const futuresPreview = useMemo(() => {
    const contracts = lotCount * selectedPreset.lotSize;
    const convertedUnits = assetMode === 'Futures' ? contracts : lotCount;
    const notional = form.entryPrice * contracts;
    const estimatedMargin = lotCount * selectedPreset.marginPerLot;
    const riskPerUnit = Math.abs(form.entryPrice - form.stopLoss);
    const estimatedRisk = riskPerUnit * contracts;
    const rewardPerUnit = Math.abs(form.targetPrice - form.entryPrice);
    const rewardRisk = estimatedRisk > 0 ? (rewardPerUnit * contracts) / estimatedRisk : 0;

    return {
      contracts,
      convertedUnits,
      notional,
      estimatedMargin,
      estimatedRisk,
      rewardRisk,
    };
  }, [assetMode, form.entryPrice, form.stopLoss, form.targetPrice, lotCount, selectedPreset]);

  const allocationData = [
    { name: 'Crypto', value: 64, color: '#7c3aed' },
    { name: 'Futures', value: 28, color: '#22c55e' },
    { name: 'India', value: 8, color: '#38bdf8' },
  ];

  const marketNotes = [
    'Track session structure: Asia, London, NY overlap.',
    'Journal catalyst, invalidation, and post-trade emotion on every fill.',
    'Separate spot, perpetuals, and exchange-margined futures to avoid distorted risk stats.',
    'Review margin concentration daily before size increases.',
  ];

  const addJournalEntry = () => {
    const newEntry: JournalEntry = {
      id: entries.length + 1,
      date: new Date().toISOString().slice(0, 10),
      setup: form.setup,
      market: assetMode === 'Futures' ? selectedPreset.symbol : form.market,
      assetMode,
      direction: form.direction,
      conviction: futuresPreview.rewardRisk >= 2 ? 'A+' : futuresPreview.rewardRisk >= 1.3 ? 'A' : 'B',
      status: 'Open',
      entryPrice: form.entryPrice,
      stopLoss: form.stopLoss,
      targetPrice: form.targetPrice,
      quantity: Number(futuresPreview.convertedUnits.toFixed(4)),
      lotSize: assetMode === 'Futures' ? selectedPreset.lotSize : undefined,
      marginUsed: Number(futuresPreview.estimatedMargin.toFixed(2)),
      capitalAtRiskPct: Number(((futuresPreview.estimatedRisk / portfolioCapital) * 100).toFixed(2)),
      pnl: 0,
      notes: form.notes,
      thesis: `${form.setup} with ${form.direction.toLowerCase()} bias and ${selectedPreset.exchange} contract framing.`,
    };
    setEntries([newEntry, ...entries]);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top left, rgba(34,197,94,0.18), transparent 26%), radial-gradient(circle at top right, rgba(56,189,248,0.14), transparent 24%), linear-gradient(180deg, #050816 0%, #07111f 40%, #050814 100%)',
        color: '#f5f7fb',
        fontFamily:
          'SF Pro Display, SF Pro Text, Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        padding: '28px 20px 60px',
      }}
    >
      <div style={{ maxWidth: 1440, margin: '0 auto', display: 'grid', gap: 20 }}>
        <section style={{ ...glassCard, padding: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap' }}>
            <div style={{ maxWidth: 760 }}>
              <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center', padding: '8px 14px', borderRadius: 999, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', fontSize: 13, color: '#c3d2e9', letterSpacing: 0.3 }}>
                <CandlestickChart size={16} />
                Rumas Journal OS · Apple polish with Bloomberg-grade density
              </div>
              <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.8rem)', lineHeight: 1.02, margin: '18px 0 14px', letterSpacing: -2.4 }}>
                Dedicated <span style={{ color: '#6ee7b7' }}>Futures Mode</span> for a discretionary trader who lives in data.
              </h1>
              <p style={{ margin: 0, fontSize: 18, lineHeight: 1.7, color: '#97a7c3', maxWidth: 700 }}>
                Built for crypto-first execution with optional Indian market workflows, lot-aware sizing, auto-converted contract units,
                margin used vs margin available tracking, and a dashboard designed to feel like Apple crafted a Bloomberg terminal for your journal.
              </p>
            </div>

            <div style={{ minWidth: 300, flex: '1 1 320px', display: 'grid', gap: 12 }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)', padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9fb0ca', fontSize: 13 }}>
                  <span>Portfolio Capital</span>
                  <span>Editable</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 10 }}>
                  <input
                    type="range"
                    min={25000}
                    max={250000}
                    step={5000}
                    value={portfolioCapital}
                    onChange={(e) => setPortfolioCapital(Number(e.target.value))}
                    style={{ width: '100%' }}
                  />
                  <strong style={{ fontSize: 22 }}>{formatCompact(portfolioCapital)}</strong>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                {[
                  { label: 'Net P&L', value: formatCurrency(totalPnl), tone: '#6ee7b7', icon: ArrowUpRight },
                  { label: 'Win Rate', value: `${winRate}%`, tone: '#93c5fd', icon: Target },
                  { label: 'Avg Risk', value: `${avgRisk.toFixed(2)}%`, tone: '#f9a8d4', icon: ShieldCheck },
                ].map((metric) => (
                  <div key={metric.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.08)', padding: 18 }}>
                    <metric.icon size={18} color={metric.tone} />
                    <div style={{ color: '#8fa1bf', fontSize: 13, marginTop: 12 }}>{metric.label}</div>
                    <div style={{ fontSize: 26, marginTop: 4, fontWeight: 700 }}>{metric.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: '2fr 1.1fr', gap: 20, alignItems: 'start' }}>
          <div style={{ ...glassCard, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 6 }}>Performance dashboard</div>
                <h2 style={{ margin: 0, fontSize: 28, letterSpacing: -1 }}>Capital curve, playbook diagnostics, and exposure rhythm</h2>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {(['Crypto', 'Futures', 'Indian Stocks'] as AssetMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setAssetMode(mode)}
                    style={{
                      padding: '10px 16px',
                      borderRadius: 999,
                      border: `1px solid ${assetMode === mode ? 'rgba(110,231,183,0.6)' : 'rgba(255,255,255,0.08)'}`,
                      background: assetMode === mode ? 'rgba(34,197,94,0.16)' : 'rgba(255,255,255,0.04)',
                      color: '#eef4ff',
                      cursor: 'pointer',
                    }}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 18 }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 18, border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div>
                    <div style={{ color: '#91a4c2', fontSize: 13 }}>Equity curve</div>
                    <div style={{ fontSize: 22, fontWeight: 700 }}>{formatCurrency(weeklyCurve[weeklyCurve.length - 1].equity)}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6ee7b7' }}>
                    <ArrowUpRight size={16} /> +3.5% weekly
                  </div>
                </div>
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <AreaChart data={weeklyCurve}>
                      <defs>
                        <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22c55e" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                      <XAxis dataKey="label" stroke="#7890b0" />
                      <YAxis stroke="#7890b0" domain={['dataMin - 500', 'dataMax + 500']} />
                      <Tooltip contentStyle={{ background: '#07111f', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16 }} />
                      <Area type="monotone" dataKey="equity" stroke="#6ee7b7" fill="url(#equityFill)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 16 }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 18, border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ color: '#91a4c2', fontSize: 13, marginBottom: 8 }}>Capital allocation</div>
                  <div style={{ width: '100%', height: 210 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={allocationData} innerRadius={58} outerRadius={82} paddingAngle={4} dataKey="value">
                          {allocationData.map((segment) => (
                            <Cell key={segment.name} fill={segment.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ background: '#07111f', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {allocationData.map((segment) => (
                      <div key={segment.name} style={{ display: 'flex', justifyContent: 'space-between', color: '#b7c4d8' }}>
                        <span>{segment.name}</span>
                        <span>{segment.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 18, border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ color: '#91a4c2', fontSize: 13, marginBottom: 10 }}>Margin monitor</div>
                  <div style={{ display: 'grid', gap: 10 }}>
                    <MetricRow label="Used" value={formatCurrency(totalMarginUsed)} />
                    <MetricRow label="Available" value={formatCurrency(marginAvailable)} />
                    <MetricRow label="Utilization" value={`${marginUtilization}%`} positive={marginUtilization < 45} />
                    <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginTop: 6 }}>
                      <div style={{ width: `${Math.min(marginUtilization, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #22c55e, #38bdf8)' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ ...glassCard, padding: 24, display: 'grid', gap: 16 }}>
            <div>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Execution cockpit</div>
              <h2 style={{ margin: '8px 0 0', fontSize: 28, letterSpacing: -1 }}>Journal entry with Futures Mode intelligence</h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
              <LabelledInput label="Asset mode">
                <select value={assetMode} onChange={(e) => setAssetMode(e.target.value as AssetMode)} style={inputStyle}>
                  <option>Crypto</option>
                  <option>Futures</option>
                  <option>Indian Stocks</option>
                </select>
              </LabelledInput>
              <LabelledInput label="Direction">
                <select value={form.direction} onChange={(e) => setForm({ ...form, direction: e.target.value as Direction })} style={inputStyle}>
                  <option>Long</option>
                  <option>Short</option>
                </select>
              </LabelledInput>
              <LabelledInput label="Market">
                {assetMode === 'Futures' ? (
                  <select
                    value={selectedPreset.symbol}
                    onChange={(e) => {
                      const next = futuresPresets.find((preset) => preset.symbol === e.target.value) ?? futuresPresets[0];
                      setSelectedPreset(next);
                      setForm({ ...form, market: next.symbol });
                    }}
                    style={inputStyle}
                  >
                    {futuresPresets.map((preset) => (
                      <option key={preset.symbol}>{preset.symbol}</option>
                    ))}
                  </select>
                ) : (
                  <input value={form.market} onChange={(e) => setForm({ ...form, market: e.target.value })} style={inputStyle} />
                )}
              </LabelledInput>
              <LabelledInput label="Setup">
                <input value={form.setup} onChange={(e) => setForm({ ...form, setup: e.target.value })} style={inputStyle} />
              </LabelledInput>
              <LabelledInput label={assetMode === 'Futures' ? 'Lots' : 'Units'}>
                <input type="number" value={lotCount} min={1} onChange={(e) => setLotCount(Number(e.target.value))} style={inputStyle} />
              </LabelledInput>
              <LabelledInput label="Lot size / contract">
                <input value={assetMode === 'Futures' ? selectedPreset.lotSize : 1} readOnly style={{ ...inputStyle, color: '#8df0c2' }} />
              </LabelledInput>
              <LabelledInput label="Entry price">
                <input type="number" value={form.entryPrice} onChange={(e) => setForm({ ...form, entryPrice: Number(e.target.value) })} style={inputStyle} />
              </LabelledInput>
              <LabelledInput label="Stop loss">
                <input type="number" value={form.stopLoss} onChange={(e) => setForm({ ...form, stopLoss: Number(e.target.value) })} style={inputStyle} />
              </LabelledInput>
              <LabelledInput label="Target">
                <input type="number" value={form.targetPrice} onChange={(e) => setForm({ ...form, targetPrice: Number(e.target.value) })} style={inputStyle} />
              </LabelledInput>
              <LabelledInput label="Notes">
                <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} style={inputStyle} />
              </LabelledInput>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 16, border: '1px solid rgba(255,255,255,0.06)', display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ color: '#91a4c2', fontSize: 13 }}>Auto-converted trade math</div>
                  <strong style={{ fontSize: 22 }}>{futuresPreview.contracts.toLocaleString()} underlying units</strong>
                </div>
                <div style={{ color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Layers3 size={16} />
                  {assetMode === 'Futures' ? `${lotCount} lots → ${futuresPreview.contracts}` : 'Spot sizing mode'}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
                <MetricPanel label="Notional" value={formatCurrency(futuresPreview.notional)} icon={CircleDollarSign} />
                <MetricPanel label="Est. Margin" value={formatCurrency(futuresPreview.estimatedMargin)} icon={Gauge} />
                <MetricPanel label="Reward / Risk" value={`${futuresPreview.rewardRisk.toFixed(2)}R`} icon={Activity} />
              </div>
              <button onClick={addJournalEntry} style={{ ...primaryButtonStyle, marginTop: 6 }}>Add journal entry</button>
            </div>
          </div>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr 1.25fr', gap: 20, alignItems: 'start' }}>
          <div style={{ ...glassCard, padding: 24 }}>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>Playbook analytics</div>
            <h3 style={{ marginTop: 8, fontSize: 26, letterSpacing: -0.8 }}>Which setups actually pay you?</h3>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={performanceByPlaybook}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" stroke="#7890b0" />
                  <YAxis stroke="#7890b0" />
                  <Tooltip contentStyle={{ background: '#07111f', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 16 }} />
                  <Bar dataKey="pnl" radius={[12, 12, 0, 0]}>
                    {performanceByPlaybook.map((item) => (
                      <Cell key={item.name} fill={item.pnl >= 0 ? '#22c55e' : '#fb7185'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {performanceByPlaybook.map((item) => (
                <MetricRow key={item.name} label={`${item.name} win rate`} value={`${item.winRate}%`} positive={item.winRate >= 55} />
              ))}
            </div>
          </div>

          <div style={{ ...glassCard, padding: 24 }}>
            <div style={{ color: '#94a3b8', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
              <CalendarRange size={15} /> Monthly calendar
            </div>
            <h3 style={{ marginTop: 8, fontSize: 26, letterSpacing: -0.8 }}>Process streaks & emotional pacing</h3>
            <div style={{ display: 'grid', gap: 8, marginTop: 18 }}>
              {monthlyCalendar.map((week, weekIndex) => (
                <div key={weekIndex} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
                  {week.map((day, dayIndex) => {
                    const positive = day.startsWith('+');
                    const neutral = day === 'Flat' || day === 'Rest';
                    return (
                      <div
                        key={`${weekIndex}-${dayIndex}`}
                        style={{
                          minHeight: 72,
                          borderRadius: 18,
                          padding: 12,
                          background: neutral
                            ? 'rgba(148,163,184,0.12)'
                            : positive
                              ? 'rgba(34,197,94,0.16)'
                              : 'rgba(251,113,133,0.16)',
                          border: '1px solid rgba(255,255,255,0.06)',
                          display: 'flex',
                          alignItems: 'flex-end',
                          color: neutral ? '#cbd5e1' : positive ? '#94f0ba' : '#fda4af',
                          fontWeight: 600,
                        }}
                      >
                        {day}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...glassCard, padding: 24 }}>
            <div style={{ color: '#94a3b8', fontSize: 13 }}>Trading framework</div>
            <h3 style={{ marginTop: 8, fontSize: 26, letterSpacing: -0.8 }}>What this one-and-only journal should track</h3>
            <div style={{ display: 'grid', gap: 12, marginTop: 18 }}>
              {marketNotes.map((note) => (
                <div key={note} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 18, padding: 14, border: '1px solid rgba(255,255,255,0.06)', color: '#c7d3e6', lineHeight: 1.6 }}>
                  {note}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
                <MetricPanel label="Futures entries" value={String(futuresEntries.length)} icon={CandlestickChart} />
                <MetricPanel label="Capital deployed" value={`${Math.round((totalMarginUsed / portfolioCapital) * 100)}%`} icon={ChartNoAxesCombined} />
              </div>
            </div>
          </div>
        </section>

        <section style={{ ...glassCard, padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <div style={{ color: '#94a3b8', fontSize: 13 }}>Journal ledger</div>
              <h2 style={{ marginTop: 8, fontSize: 28, letterSpacing: -1 }}>Execution log with thesis, margin, and lot context</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#8ddcb0', fontSize: 14 }}>
              <ArrowDownRight size={16} /> Review losers with the same intensity as winners.
            </div>
          </div>

          <div style={{ overflowX: 'auto', marginTop: 18 }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 12px', minWidth: 1080 }}>
              <thead>
                <tr style={{ color: '#91a4c2', textAlign: 'left', fontSize: 13 }}>
                  {['Date', 'Market', 'Mode', 'Setup', 'Size', 'Margin', 'Risk %', 'P&L', 'Notes'].map((heading) => (
                    <th key={heading} style={{ fontWeight: 500, padding: '0 12px 8px' }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id} style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <td style={tableCellStyle}>{entry.date}</td>
                    <td style={tableCellStyle}>
                      <div style={{ fontWeight: 700 }}>{entry.market}</div>
                      <div style={{ color: '#7f95b2', fontSize: 12 }}>{entry.direction} · {entry.status}</div>
                    </td>
                    <td style={tableCellStyle}>{entry.assetMode}</td>
                    <td style={tableCellStyle}>
                      <div>{entry.setup}</div>
                      <div style={{ color: '#7f95b2', fontSize: 12 }}>{entry.thesis}</div>
                    </td>
                    <td style={tableCellStyle}>{entry.lotSize ? `${entry.quantity} (${entry.lotSize}/lot)` : entry.quantity}</td>
                    <td style={tableCellStyle}>{formatCurrency(entry.marginUsed)}</td>
                    <td style={tableCellStyle}>{entry.capitalAtRiskPct}%</td>
                    <td style={{ ...tableCellStyle, color: entry.pnl >= 0 ? '#8df0c2' : '#fda4af', fontWeight: 700 }}>{formatCurrency(entry.pnl)}</td>
                    <td style={tableCellStyle}>{entry.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

const LabelledInput: React.FC<React.PropsWithChildren<{ label: string }>> = ({ label, children }) => (
  <label style={{ display: 'grid', gap: 8 }}>
    <span style={{ color: '#91a4c2', fontSize: 13 }}>{label}</span>
    {children}
  </label>
);

const MetricPanel: React.FC<{ label: string; value: string; icon: React.ComponentType<{ size?: number; color?: string }> }> = ({ label, value, icon: Icon }) => (
  <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 20, padding: 16, border: '1px solid rgba(255,255,255,0.06)' }}>
    <Icon size={18} color="#7dd3fc" />
    <div style={{ color: '#90a3c2', fontSize: 13, marginTop: 12 }}>{label}</div>
    <div style={{ marginTop: 4, fontWeight: 700, fontSize: 22 }}>{value}</div>
  </div>
);

const MetricRow: React.FC<{ label: string; value: string; positive?: boolean }> = ({ label, value, positive }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#d7e1f0' }}>
    <span style={{ color: '#95a7c3' }}>{label}</span>
    <strong style={{ color: positive === undefined ? '#f8fafc' : positive ? '#8df0c2' : '#fda4af' }}>{value}</strong>
  </div>
);

const inputStyle: React.CSSProperties = {
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.05)',
  color: '#f8fafc',
  padding: '12px 14px',
  outline: 'none',
  width: '100%',
};

const primaryButtonStyle: React.CSSProperties = {
  borderRadius: 18,
  border: '1px solid rgba(110,231,183,0.4)',
  background: 'linear-gradient(135deg, rgba(34,197,94,0.24), rgba(56,189,248,0.2))',
  color: '#f8fafc',
  padding: '14px 18px',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
};

const tableCellStyle: React.CSSProperties = {
  padding: '16px 12px',
  borderTop: '1px solid rgba(255,255,255,0.05)',
  borderBottom: '1px solid rgba(255,255,255,0.05)',
  color: '#e4ebf5',
  verticalAlign: 'top',
};

export default App;
