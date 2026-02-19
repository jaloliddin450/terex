
import React, { useState, useEffect } from 'react';
import { Truck, Plus, Search, Loader2, X, Check, Gauge, Settings, User, CheckCircle2 } from 'lucide-react';
import { machineService } from '../services/machineService';
import { Machine, Employee } from '../types';

interface MachinesProps {
  currentUser: Employee;
  selectionMode?: boolean;
  onSelect?: (machine: Machine) => void;
}

export const Machines: React.FC<MachinesProps> = ({ currentUser, selectionMode, onSelect }) => {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    raqam: '',
    model: '',
    hajmi: '',
    xizmatTuri: 'Suv tashish'
  });

  const loadData = async () => {
    setMachines(machineService.getLocalMachines());
    const data = await machineService.getAllMachines();
    setMachines(data);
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
    const newMachine: Machine = {
      id: generate5CharId(),
      raqam: formData.raqam,
      model: formData.model,
      hajmi: formData.hajmi,
      xizmatTuri: formData.xizmatTuri,
      muallif: `${currentUser.ism} ${currentUser.familya}`
    };
    const success = await machineService.addMachine(newMachine);
    if (success) {
      setMachines(prev => [newMachine, ...prev]);
      setIsModalOpen(false);
      setFormData({ raqam: '', model: '', hajmi: '', xizmatTuri: 'Suv tashish' });
    }
    setIsSubmitting(false);
  };

  const filtered = machines.filter(m => 
    m.raqam.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Truck className="text-blue-600" /> Maxsus Texnikalar
            {selectionMode && <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full animate-pulse">Tanlash rejimi</span>}
          </h2>
          <p className="text-slate-500 text-sm">Mashinalar parki</p>
        </div>
        <div className="flex w-full md:w-auto gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input type="text" placeholder="Raqam..." className="w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20">
            <Plus size={18} /> Qo'shish
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((machine) => (
          <div key={machine.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 relative group">
            {selectionMode && (
              <button 
                onClick={() => onSelect && onSelect(machine)}
                className="absolute top-4 right-4 z-10 flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black hover:bg-emerald-700 shadow-lg"
              >
                <CheckCircle2 size={16} /> Tanlash
              </button>
            )}
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600"><Truck size={24} /></div>
              <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-black">{machine.raqam}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">{machine.model}</h3>
            <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase mb-4"><Settings size={14} /> {machine.xizmatTuri}</div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-xs font-bold">
              <div className="text-slate-500">Hajmi</div>
              <div className="text-slate-900">{machine.hajmi}</div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <h3 className="text-xl font-black text-slate-900 mb-6">Yangi texnika</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Mashina raqami" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.raqam} onChange={(e) => setFormData({...formData, raqam: e.target.value})} />
              <input required placeholder="Model" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.model} onChange={(e) => setFormData({...formData, model: e.target.value})} />
              <input required placeholder="Hajmi (m³)" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.hajmi} onChange={(e) => setFormData({...formData, hajmi: e.target.value})} />
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 font-bold text-slate-400">Bekor</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl">Qo'shish</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
