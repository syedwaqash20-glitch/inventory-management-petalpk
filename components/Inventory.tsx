
import React, { useRef, useState } from 'react';
import { InventoryItem } from '../types';

interface InventoryProps {
  inventory: InventoryItem[];
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => void;
  onAddItem: (item: Omit<InventoryItem, 'id'>) => void;
  onImport: (file: File) => void;
}

const Inventory: React.FC<InventoryProps> = ({ inventory, onUpdateItem, onAddItem, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState<Omit<InventoryItem, 'id'>>({
    name: '',
    type: 'plant',
    sku: '',
    stock: 0,
    cost: 0,
    reorderThreshold: 10,
    targetStock: 50,
    color: ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImport(e.target.files[0]);
    }
  };

  const submitAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    onAddItem(newItem);
    setShowAddModal(false);
    setNewItem({
      name: '', type: 'plant', sku: '', stock: 0, cost: 0,
      reorderThreshold: 10, targetStock: 50, color: ''
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Inventory Management</h2>
          <p className="text-sm text-gray-500">Manage stock levels and unit costs for plants and pots.</p>
        </div>
        <div className="flex space-x-3">
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".csv,.xlsx" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Import Shopify Products
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
          >
            + Add New Item
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold">Item & SKU</th>
              <th className="px-6 py-4 font-semibold">Type</th>
              <th className="px-6 py-4 font-semibold">Stock</th>
              <th className="px-6 py-4 font-semibold">Unit Cost (Rs)</th>
              <th className="px-6 py-4 font-semibold">Threshold</th>
              <th className="px-6 py-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {inventory.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-800">{item.name}</span>
                    <span className="text-xs text-gray-400">{item.sku}</span>
                    {item.color && <span className="text-[10px] text-gray-500 mt-1 uppercase tracking-tighter">Color: {item.color}</span>}
                  </div>
                </td>
                <td className="px-6 py-4 capitalize text-sm text-gray-600">{item.type}</td>
                <td className="px-6 py-4">
                  <input
                    type="number"
                    value={item.stock}
                    onChange={(e) => onUpdateItem(item.id, { stock: parseInt(e.target.value) || 0 })}
                    className="w-20 px-2 py-1 bg-gray-50 border border-gray-200 rounded text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                  />
                </td>
                <td className="px-6 py-4">
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">Rs.</span>
                    <input
                      type="number"
                      value={item.cost}
                      onChange={(e) => onUpdateItem(item.id, { cost: parseFloat(e.target.value) || 0 })}
                      className="w-24 pl-8 pr-2 py-1 bg-gray-50 border border-gray-200 rounded text-sm focus:ring-1 focus:ring-emerald-500 outline-none font-medium"
                    />
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{item.reorderThreshold}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    item.stock <= item.reorderThreshold ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {item.stock <= item.reorderThreshold ? 'Restock' : 'OK'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">Add Inventory Item</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <form onSubmit={submitAddItem} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Item Name</label>
                  <input required value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">SKU</label>
                  <input required value={newItem.sku} onChange={e => setNewItem({...newItem, sku: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Type</label>
                  <select value={newItem.type} onChange={e => setNewItem({...newItem, type: e.target.value as any})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-emerald-500">
                    <option value="plant">Plant</option>
                    <option value="pot">Pot</option>
                    <option value="bundle">Bundle</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Unit Cost (Rs)</label>
                  <input type="number" required value={newItem.cost} onChange={e => setNewItem({...newItem, cost: parseFloat(e.target.value) || 0})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Initial Stock</label>
                  <input type="number" required value={newItem.stock} onChange={e => setNewItem({...newItem, stock: parseInt(e.target.value) || 0})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
                </div>
              </div>
              <div className="pt-4 flex space-x-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg font-bold">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg font-bold">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
