
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Orders from './components/Orders';
import Inventory from './components/Inventory';
import RestockPlanner from './components/RestockPlanner';
import Campaigns from './components/Campaigns';
import Finance from './components/Finance';
import Settings from './components/Settings';
import Auth from './components/Auth';
import { View, FinanceSubView, Order, InventoryItem, UnitCosts, DashboardStats, Campaign, Transaction, Partner } from './types';
import { DEFAULT_COSTS, INITIAL_INVENTORY } from './constants';
import { getAIInsights } from './services/geminiService';
import { loadData, syncData, logout as apiLogout, isAuthenticated, getUser, AuthUser } from './services/apiService';

declare var XLSX: any;

const App: React.FC = () => {
  const [user, setUser] = useState<AuthUser | null>(getUser());
  const [currentView, setView] = useState<View>(View.DASHBOARD);
  const [financeSubView, setFinanceSubView] = useState<FinanceSubView>(FinanceSubView.OVERVIEW);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [unitCosts, setUnitCosts] = useState<UnitCosts>(DEFAULT_COSTS);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]); 
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [aiInsight, setAiInsight] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalProfit: 0,
    orderCount: 0,
    topPlants: [],
    totalAdSpend: 0,
    avgOrderValue: 0
  });

  const appLoadData = async () => {
    try {
      const data = await loadData();
      
      if (data.status === 'empty') {
        setIsLoading(false);
        return;
      }

      if (data.settings) setUnitCosts(data.settings);
      if (data.inventory) setInventory(data.inventory);
      if (data.partners) setPartners(data.partners);
      if (data.transactions) setTransactions(data.transactions);
      if (data.campaigns) setCampaigns(data.campaigns);
      if (data.orders) setOrders(data.orders);
    } catch (err: any) {
      console.error("Database load error:", err);
      if (err.message === 'SESSION_EXPIRED') {
         setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const appSyncToDatabase = async () => {
    if (isLoading) return;
    setIsSyncing(true);
    try {
      await syncData({
        settings: unitCosts,
        inventory,
        partners,
        transactions,
        campaigns,
        orders
      });
    } catch (err: any) {
      console.error("Sync error:", err);
      if (err.message === 'SESSION_EXPIRED') {
         setUser(null);
      }
    } finally {
      setTimeout(() => setIsSyncing(false), 800);
    }
  };

  useEffect(() => { if (user) appLoadData(); }, [user]);

  useEffect(() => {
    if (!isLoading && user) {
      const timer = setTimeout(() => appSyncToDatabase(), 3000);
      return () => clearTimeout(timer);
    }
  }, [unitCosts, inventory, partners, transactions, campaigns, orders, user]);

  const calculateStats = useCallback(() => {
    let revenue = 0;
    let profit = 0;
    const plantsMap: Record<string, number> = {};

    orders.forEach(order => {
      revenue += order.totalRevenue;
      profit += order.netProfit;
      order.lineItems.forEach(li => {
        if (li.name.toLowerCase().includes('plant')) {
          plantsMap[li.name] = (plantsMap[li.name] || 0) + li.quantity;
        }
      });
    });

    const topPlants = Object.entries(plantsMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const totalAdSpend = campaigns.reduce((acc, c) => acc + c.spend, 0);

    setStats({
      totalRevenue: revenue,
      totalProfit: profit - totalAdSpend,
      orderCount: orders.length,
      topPlants,
      totalAdSpend,
      avgOrderValue: orders.length > 0 ? revenue / orders.length : 0
    });
  }, [orders, campaigns]);

  useEffect(() => { calculateStats(); }, [calculateStats]);

  const handleImportOrders = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      processShopifyData(XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]));
    };
    reader.readAsArrayBuffer(file);
  };

  const processShopifyData = (rawOrders: any[]) => {
    const processedOrders: Order[] = [];
    const newInventory = [...inventory];
    const orderGroups: Record<string, any[]> = {};

    rawOrders.forEach(row => {
      const id = row.Name || row['Order Number'];
      if (!id) return;
      if (!orderGroups[id]) orderGroups[id] = [];
      orderGroups[id].push(row);
    });

    Object.entries(orderGroups).forEach(([id, rows]) => {
      const firstRow = rows[0];
      const lineItems = rows.map(r => {
        const qty = parseInt(r['Lineitem quantity'] || 1);
        const sku = r['Lineitem sku'] || '';
        const name = r['Lineitem name'] || 'Unknown';
        const invItem = newInventory.find(i => i.sku === sku);
        let itemBaseCost = invItem ? invItem.cost : (name.toLowerCase().includes('pot') ? unitCosts.pot : unitCosts.plant);
        if (invItem) invItem.stock -= qty;
        return { name, sku, quantity: qty, price: parseFloat(r['Lineitem price'] || 0), calculatedCost: itemBaseCost * qty };
      });

      const itemsCost = lineItems.reduce((acc, li) => acc + li.calculatedCost, 0);
      const overhead = unitCosts.box + unitCosts.packagingMaterial + unitCosts.sticker + unitCosts.advertising + unitCosts.shipping;
      const totalCost = itemsCost + overhead;
      const totalRevenue = parseFloat(firstRow.Total || 0);

      processedOrders.push({
        id, orderNumber: id, date: firstRow['Created at'] || 'Unknown', 
        customer: firstRow['Customer Name'] || 'Customer',
        lineItems, totalRevenue, totalCost, netProfit: totalRevenue - totalCost, status: firstRow['Financial Status'] || 'Paid'
      });
    });

    setOrders(processedOrders);
    setInventory(newInventory);
    setView(View.DASHBOARD);
  };

  const renderView = () => {
    if (isLoading) return <div className="h-full flex items-center justify-center text-gray-400 font-black animate-pulse uppercase tracking-widest">Waking Data Cloud...</div>;

    switch (currentView) {
      case View.DASHBOARD: return <Dashboard stats={stats} orders={orders} />;
      case View.FINANCE: return <Finance 
        subView={financeSubView} 
        transactions={transactions} 
        partners={partners} 
        orders={orders}
        stats={stats}
        onAddTransaction={t => setTransactions([...transactions, {...t, id: `tx-${Date.now()}`}])}
        onAddPartner={n => setPartners([...partners, {id: `${Date.now()}`, name: n}])}
        onRemovePartner={id => setPartners(partners.filter(p => p.id !== id))}
      />;
      case View.ORDERS: return <Orders orders={orders} unitCosts={unitCosts} onImport={handleImportOrders} onUpdateNote={(id, note) => setOrders(prev => prev.map(o => o.id === id ? {...o, notes: note} : o))} />;
      case View.INVENTORY: return <Inventory inventory={inventory} onUpdateItem={(id, u) => setInventory(prev => prev.map(i => i.id === id ? {...i, ...u} : i))} onAddItem={i => setInventory([...inventory, {...i, id: `inv-${Date.now()}`}])} onImport={() => {}} />;
      case View.RESTOCK: return <RestockPlanner inventory={inventory} />;
      case View.CAMPAIGNS: return <Campaigns campaigns={campaigns} onImport={f => {}} onUpdateSpend={(id, s) => setCampaigns(prev => prev.map(c => c.id === id ? {...c, spend: s} : c))} avgOrderValue={stats.avgOrderValue} avgOrderCost={0} />;
      case View.SETTINGS: return <Settings unitCosts={unitCosts} setUnitCosts={setUnitCosts} inventory={inventory} />;
      case View.AI_INSIGHTS: return (
        <div className="max-w-3xl bg-white p-12 rounded-[3rem] shadow-sm border border-emerald-50">
          <h2 className="text-3xl font-black mb-6 tracking-tight">✨ AI Advisor</h2>
          <button onClick={async () => { setIsAiLoading(true); setAiInsight(await getAIInsights(orders, stats)); setIsAiLoading(false); }}
            disabled={isAiLoading || orders.length === 0}
            className="px-10 py-5 bg-emerald-600 text-white rounded-2xl font-black hover:bg-emerald-700 shadow-xl transition-all uppercase tracking-widest text-xs">
            {isAiLoading ? 'Synthesizing...' : 'Generate Performance Audit'}
          </button>
          {aiInsight && <div className="mt-10 p-10 bg-emerald-50 rounded-[3rem] text-emerald-900 leading-relaxed font-bold border border-emerald-100 whitespace-pre-line">{aiInsight}</div>}
        </div>
      );
      default: return <Dashboard stats={stats} orders={orders} />;
    }
  };

  const handleLogout = () => {
    apiLogout();
    setUser(null);
  };

  if (!user) {
    return <Auth onAuthenticated={setUser} />;
  }

  return (
    <div className="min-h-screen flex bg-gray-50 overflow-hidden font-inter">
      <Sidebar 
        currentView={currentView} 
        setView={setView} 
        financeSubView={financeSubView} 
        setFinanceSubView={setFinanceSubView} 
      />
      <main className="flex-1 ml-64 h-screen overflow-y-auto p-12">
        <header className="mb-12">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-5xl font-black text-gray-900 tracking-tighter capitalize">
                {currentView === View.FINANCE ? financeSubView.toLowerCase().replace('_', ' ') : currentView.toLowerCase().replace('_', ' ')}
              </h1>
              <div className="flex items-center space-x-3 mt-2">
                <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">{user.business_name || 'Petal.pk'} Intelligence Cloud</p>
                <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isSyncing ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                   <div className={`w-2 h-2 rounded-full ${isSyncing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                   <span>{isSyncing ? 'Cloud Syncing' : 'Connected to Storage'}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
               <div className="flex flex-col items-end gap-2">
                 <button onClick={handleLogout} className="px-3 py-1 text-xs font-bold text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors rounded-lg flex items-center gap-1">
                   Logout
                 </button>
                 <div>
                   <p className="text-xs font-black text-emerald-500 uppercase tracking-widest">Real-time Surplus</p>
                   <p className="text-2xl font-black text-gray-900">Rs. {Math.round(stats.totalProfit).toLocaleString()}</p>
                 </div>
               </div>
            </div>
          </div>
        </header>
        {renderView()}
      </main>
    </div>
  );
};

export default App;
