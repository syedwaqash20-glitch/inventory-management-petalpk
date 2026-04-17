import React from 'react';
import { UnitCosts, InventoryItem } from '../types';

interface SettingsProps {
  unitCosts: UnitCosts;
  setUnitCosts: (costs: UnitCosts) => void;
  inventory: InventoryItem[];
}

const Settings: React.FC<SettingsProps> = ({ unitCosts, setUnitCosts, inventory }) => {
  const handleChange = (field: keyof UnitCosts, value: string) => {
    setUnitCosts({ ...unitCosts, [field]: parseFloat(value) || 0 });
  };

  const overheadFields = [
    { key: 'usdRate', label: 'USD/PKR Exchange', icon: '💱' },
    { key: 'box', label: 'Corrugated Box', icon: '📦' },
    { key: 'packagingMaterial', label: 'Safety Wrap/Soil', icon: '🧶' },
    { key: 'sticker', label: 'Branding/Logo', icon: '🏷️' },
    { key: 'advertising', label: 'Marketing Target (CPA)', icon: '📢' },
    { key: 'shipping', label: 'Delivery Cost', icon: '🚚' },
  ];

  const plantItems = inventory.filter(i => i.type === 'plant');
  const potItems = inventory.filter(i => i.type === 'pot');
  const otherItems = inventory.filter(i => i.type !== 'plant' && i.type !== 'pot');

  return (
    <div className="max-w-6xl space-y-12 pb-20">
      <header>
         <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Cost Intelligence</h2>
         <p className="text-gray-500 font-medium">Define operational overheads and specific product base rates.</p>
      </header>

      {/* Global Overhead */}
      <section className="space-y-6">
        <h3 className="text-xs font-black text-emerald-500 uppercase tracking-widest flex items-center">
           <span className="mr-2">⚡</span> Logistics & Overhead Factors
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {overheadFields.map((f) => (
            <div key={f.key} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md">
               <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{f.label}</label>
               <div className="relative flex items-center">
                  <span className="text-emerald-500 font-black text-xl mr-3">{f.icon}</span>
                  <input 
                    type="number"
                    value={unitCosts[f.key as keyof UnitCosts]}
                    onChange={(e) => handleChange(f.key as keyof UnitCosts, e.target.value)}
                    className="w-full bg-transparent border-none outline-none font-black text-2xl text-gray-900 focus:ring-0"
                  />
               </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dedicated Plant Rates Section */}
      <section className="space-y-6">
        <h3 className="text-xs font-black text-green-500 uppercase tracking-widest flex items-center">
           <span className="mr-2">🌿</span> Plant Rates
        </h3>
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
           <table className="w-full text-left">
              <thead>
                 <tr className="bg-gray-50 text-gray-400 text-[9px] uppercase font-black tracking-widest">
                    <th className="px-10 py-5">Variety Name</th>
                    <th className="px-10 py-5">SKU</th>
                    <th className="px-10 py-5">Live Base Cost (Rs)</th>
                    <th className="px-10 py-5">Status</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                 {plantItems.map(item => (
                    <tr key={item.id} className="hover:bg-green-50/50 transition-all">
                       <td className="px-10 py-5 font-black text-gray-900 text-sm">{item.name}</td>
                       <td className="px-10 py-5 text-xs font-bold text-gray-400">{item.sku}</td>
                       <td className="px-10 py-5 font-black text-emerald-600">Rs. {item.cost.toLocaleString()}</td>
                       <td className="px-10 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">
                         {item.stock > 0 ? 'In Stock' : 'Out of Stock'}
                       </td>
                    </tr>
                 ))}
                 {plantItems.length === 0 && (
                   <tr><td colSpan={4} className="px-10 py-8 text-center text-gray-400 italic font-bold">No plants in inventory.</td></tr>
                 )}
              </tbody>
           </table>
        </div>
      </section>

      {/* Pot Rates & Specific Variants */}
      <section className="space-y-6">
        <h3 className="text-xs font-black text-blue-500 uppercase tracking-widest flex items-center">
           <span className="mr-2">🏺</span> Pot & Hardware Base Rates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {potItems.map(item => (
              <div key={item.id} className="bg-white p-8 rounded-[2rem] border border-blue-50 shadow-sm transition-all hover:-translate-y-1">
                 <div className="flex justify-between items-start mb-2">
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{item.sku}</p>
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-500 text-[8px] font-black uppercase rounded tracking-tighter">Variant</span>
                 </div>
                 <h4 className="font-black text-gray-900 text-sm mb-4 leading-tight">{item.name}</h4>
                 <div className="flex items-baseline space-x-1">
                    <span className="text-[10px] font-black text-blue-500">Rs.</span>
                    <span className="text-2xl font-black text-gray-900">{item.cost.toLocaleString()}</span>
                 </div>
              </div>
           ))}
           {potItems.length === 0 && (
              <div className="col-span-full py-12 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-[2rem] font-bold">No pots defined in inventory.</div>
           )}
        </div>
      </section>

      {/* Other Bundles or Items */}
      {otherItems.length > 0 && (
        <section className="space-y-6">
          <h3 className="text-xs font-black text-purple-500 uppercase tracking-widest flex items-center">
             <span className="mr-2">📦</span> Other Product Rates
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {otherItems.map(item => (
                <div key={item.id} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{item.sku}</p>
                   <h4 className="font-black text-gray-900 text-sm mb-4 leading-tight">{item.name}</h4>
                   <p className="text-xl font-black text-gray-900">Rs. {item.cost.toLocaleString()}</p>
                </div>
             ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Settings;