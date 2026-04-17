
import React from 'react';
import { View, FinanceSubView } from '../types';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
  financeSubView: FinanceSubView;
  setFinanceSubView: (sub: FinanceSubView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, financeSubView, setFinanceSubView }) => {
  const menuItems = [
    { id: View.DASHBOARD, label: 'Overview', icon: '📊' },
    { id: View.FINANCE, label: 'Finance', icon: '💰' },
    { id: View.ORDERS, label: 'Orders', icon: '📝' },
    { id: View.INVENTORY, label: 'Inventory', icon: '📦' },
    { id: View.RESTOCK, label: 'Restock', icon: '🚛' },
    { id: View.CAMPAIGNS, label: 'FB Ads', icon: '📱' },
    { id: View.SETTINGS, label: 'Costs', icon: '⚙️' },
    { id: View.AI_INSIGHTS, label: 'AI Advisor', icon: '✨' },
  ];

  const financeSubItems = [
    { id: FinanceSubView.OVERVIEW, label: 'Finance Hub' },
    { id: FinanceSubView.EQUITY, label: 'Partners' },
    { id: FinanceSubView.TRANSACTIONS, label: 'Ledger Logs' },
    { id: FinanceSubView.PL_STATEMENT, label: 'P&L Statement' },
  ];

  return (
    <div className="w-64 bg-white h-screen shadow-lg flex flex-col fixed left-0 top-0 z-50 border-r border-gray-100">
      <div className="p-6 flex items-center space-x-3">
        <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-emerald-200 shadow-lg">
          P
        </div>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Petal.pk</h1>
      </div>
      
      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <React.Fragment key={item.id}>
              <button
                onClick={() => setView(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-100'
                    : 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-600'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="font-semibold text-sm">{item.label}</span>
              </button>
              
              {/* Conditional Sub-Menu for Finance */}
              {item.id === View.FINANCE && isActive && (
                <div className="mt-2 mb-4 ml-8 space-y-1 border-l-2 border-emerald-100 pl-4 animate-in slide-in-from-top-2 duration-300">
                  {financeSubItems.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => setFinanceSubView(sub.id)}
                      className={`w-full text-left py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
                        financeSubView === sub.id ? 'text-emerald-600' : 'text-gray-400 hover:text-emerald-500'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-50">
        <div className="bg-gray-900 rounded-2xl p-4 text-white text-sm shadow-xl">
          <p className="font-bold mb-1 flex items-center">
            <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
            Intelligence Active
          </p>
          <p className="text-gray-400 text-xs">V3.1.2 Finance Module</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
