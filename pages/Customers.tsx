
import React, { useState, useEffect } from 'react';
import { Search, Plus, Phone, MapPin, Loader2, X, Check, Building2, UserCircle, User, CheckCircle2 } from 'lucide-react';
import { customerService } from '../services/customerService';
import { Customer, Employee } from '../types';

interface CustomersProps {
  currentUser: Employee;
  selectionMode?: boolean;
  onSelect?: (customer: Customer) => void;
}

export const Customers: React.FC<CustomersProps> = ({ currentUser, selectionMode, onSelect }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    type: 'Shaxsiy',
    leadSource: 'Instagram',
    objectName: ''
  });

  const loadData = async () => {
    setCustomers(customerService.getLocalCustomers());
    setIsLoading(true);
    const data = await customerService.getAllCustomers();
    setCustomers(data);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const generate5CharId = (): string => {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let result = '';
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const newCustomer: Customer = {
      id: generate5CharId(),
      name: formData.name,
      phone: formData.phone,
      address: formData.address,
      type: formData.type,
      leadSource: formData.leadSource,
      objectName: formData.type === 'Obyekt' ? formData.objectName : 'Shaxsiy xonadon',
      author: `${currentUser.ism} ${currentUser.familya}`
    };
    const success = await customerService.addCustomer(newCustomer);
    if (success) {
      setCustomers(prev => [newCustomer, ...prev]);
      setIsModalOpen(false);
      setFormData({ name: '', phone: '', address: '', type: 'Shaxsiy', leadSource: 'Instagram', objectName: '' });
    }
    setIsSubmitting(false);
  };

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm) ||
    (c.objectName && c.objectName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <UserCircle className="text-blue-600" /> Mijozlar Bazasi
            {selectionMode && <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full animate-pulse">Tanlash rejimi</span>}
          </h2>
          <p className="text-slate-500 text-sm">Barcha ro'yxatdan o'tgan mijozlar</p>
        </div>
        <div className="flex w-full md:w-auto gap-3">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Qidirish..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold transition-all shadow-lg">
            <Plus size={18} /> Qo'shish
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Harakat</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">ID</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Mijoz / Turi</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Obyekt nomi</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Aloqa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((customer) => (
                <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    {selectionMode ? (
                      <button onClick={() => onSelect && onSelect(customer)} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700">
                        <CheckCircle2 size={14} /> Tanlash
                      </button>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono font-bold text-blue-600">#{customer.id}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900 leading-none mb-1">{customer.name}</div>
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-blue-100 text-blue-700">{customer.type}</span>
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-slate-600">
                    {customer.type === 'Obyekt' ? customer.objectName : 'Shaxsiy'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-slate-700">{customer.phone}</div>
                    <div className="text-[11px] text-slate-400 truncate max-w-[150px]">{customer.address}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden p-8">
            <h3 className="text-xl font-black text-slate-900 mb-6">Yangi mijoz</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Ism sharif" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
              <input required placeholder="Telefon" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              <input required placeholder="Manzil" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} />
              <div className="flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-slate-400 font-bold">Bekor qilish</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
