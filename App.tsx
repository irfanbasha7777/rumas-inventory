import React, { useState } from 'react';
import { LayoutDashboard, Package, ShoppingCart, MessageSquare, Settings as SettingsIcon } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Sales from './components/Sales';
import AIChat from './components/AIChat';
import Settings from './components/Settings';

type Tab = 'dashboard' | 'inventory' | 'sales' | 'ai' | 'settings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'inventory': return <Inventory />;
      case 'sales': return <Sales />;
      case 'ai': return <AIChat />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Top Mobile Bar (only visible on small screens usually, but we keep it clean) */}
      <header className="bg-white shadow-sm p-4 sticky top-0 z-10 md:hidden flex items-center justify-between">
         <span className="font-bold text-xl text-emerald-700 tracking-tight">Romos</span>
      </header>

      {/* Main Content Area */}
      <main className="max-w-4xl mx-auto p-4 md:p-8 min-h-screen">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 shadow-lg z-50">
        <div className="max-w-4xl mx-auto flex justify-around items-center">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`flex flex-col items-center py-3 px-2 flex-1 ${activeTab === 'dashboard' ? 'text-emerald-600' : 'text-gray-400'}`}
          >
            <LayoutDashboard size={24} strokeWidth={activeTab === 'dashboard' ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">Home</span>
          </button>
          
          <button 
            onClick={() => setActiveTab('inventory')} 
            className={`flex flex-col items-center py-3 px-2 flex-1 ${activeTab === 'inventory' ? 'text-emerald-600' : 'text-gray-400'}`}
          >
            <Package size={24} strokeWidth={activeTab === 'inventory' ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">Items</span>
          </button>

          {/* Central Action Button */}
          <div className="relative -top-6">
            <button 
              onClick={() => setActiveTab('sales')} 
              className="bg-emerald-600 text-white p-4 rounded-full shadow-xl hover:bg-emerald-700 transition transform hover:scale-105"
            >
              <ShoppingCart size={28} />
            </button>
          </div>

          <button 
            onClick={() => setActiveTab('ai')} 
            className={`flex flex-col items-center py-3 px-2 flex-1 ${activeTab === 'ai' ? 'text-emerald-600' : 'text-gray-400'}`}
          >
            <MessageSquare size={24} strokeWidth={activeTab === 'ai' ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">AI Help</span>
          </button>

          <button 
            onClick={() => setActiveTab('settings')} 
            className={`flex flex-col items-center py-3 px-2 flex-1 ${activeTab === 'settings' ? 'text-emerald-600' : 'text-gray-400'}`}
          >
            <SettingsIcon size={24} strokeWidth={activeTab === 'settings' ? 2.5 : 2} />
            <span className="text-[10px] font-medium mt-1">Config</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default App;
