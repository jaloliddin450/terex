
import React from 'react';
import { InventoryItem } from '../types';
import { Package, AlertCircle, ShoppingCart } from 'lucide-react';

const mockInventory: InventoryItem[] = [
  { id: 'I-001', name: 'Polietilen quvur (50mm)', quantity: 450, unit: 'm', category: 'Quvurlar' },
  { id: 'I-002', name: 'Zadvijka (100mm)', quantity: 5, unit: 'dona', category: 'Armatura' },
  { id: 'I-003', name: 'Suv hisoblagich G-20', quantity: 12, unit: 'dona', category: 'O\'lchov asboblari' },
  { id: 'I-004', name: 'Gidrant (er osti)', quantity: 2, unit: 'dona', category: 'Yong\'in xavfsizligi' },
];

export const Inventory: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mockInventory.map((item) => (
          <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                <Package size={20} />
              </div>
              {item.quantity < 10 && (
                <div className="flex items-center gap-1 text-xs font-bold text-rose-500 animate-pulse">
                  <AlertCircle size={12} /> Kam qolgan
                </div>
              )}
            </div>
            <h4 className="font-bold text-slate-800 text-sm mb-1">{item.name}</h4>
            <p className="text-xs text-slate-500 mb-4">{item.category}</p>
            <div className="flex justify-between items-end">
              <div className="text-2xl font-black text-slate-900">
                {item.quantity} <span className="text-xs font-medium text-slate-400">{item.unit}</span>
              </div>
              <button className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-colors">
                <ShoppingCart size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-blue-600 p-8 rounded-2xl text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-blue-200">
        <div>
          <h3 className="text-xl font-bold mb-2">Inventarizatsiya qilish vaqti keldi!</h3>
          <p className="text-blue-100 text-sm">Oxirgi tekshiruv 3 oy oldin o'tkazilgan. Sanoat xavfsizligi uchun zaxiralarni yangilang.</p>
        </div>
        <button className="px-8 py-3 bg-white text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-colors shadow-lg">
          Hisobotni yuklash
        </button>
      </div>
    </div>
  );
};
