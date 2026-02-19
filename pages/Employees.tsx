
import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Phone, Briefcase, Loader2, Check, X, CheckCircle2 } from 'lucide-react';
import { employeeService, isSuperAdmin } from '../services/employeeService';
import { Employee } from '../types';

interface EmployeesProps {
  selectionMode?: boolean;
  onSelect?: (employee: Employee) => void;
}

export const Employees: React.FC<EmployeesProps> = ({ selectionMode, onSelect }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    ism: '',
    familya: '',
    phone: '',
    password: '',
    lavozim: 'operator'
  });

  const loadData = async () => {
    setEmployees(employeeService.getLocalEmployees());
    const data = await employeeService.getAllEmployees();
    setEmployees(data);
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
    const newEmployee: Employee = { ...formData, id: generate5CharId() };
    const success = await employeeService.addEmployee(newEmployee);
    if (success) {
      setEmployees(prev => [newEmployee, ...prev]);
      setIsModalOpen(false);
      setFormData({ ism: '', familya: '', phone: '', password: '', lavozim: 'operator' });
    }
    setIsSubmitting(false);
  };

  const filteredEmployees = employees.filter(emp => {
    const isVisible = !isSuperAdmin(emp.lavozim);
    const matchesSearch = 
      emp.ism.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.familya.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.id.includes(searchTerm);
    return isVisible && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            Xodimlar
            {selectionMode && <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full animate-pulse">Tanlash rejimi (Shafyorlar)</span>}
          </h2>
          <p className="text-slate-500 text-sm mt-1">Barcha faol xodimlar</p>
        </div>
        <div className="flex w-full md:w-auto gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input type="text" placeholder="Qidirish..." className="w-full pl-10 pr-4 py-2.5 bg-white border rounded-xl" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg">
            <UserPlus size={18} /> Qo'shish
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
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Xodim</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Lavozim</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Telefon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    {selectionMode && emp.lavozim.toLowerCase() === 'shafyor' ? (
                      <button onClick={() => onSelect && onSelect(emp)} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700">
                        <CheckCircle2 size={14} /> Tanlash
                      </button>
                    ) : (
                      <span className="text-slate-300">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-blue-600">#{emp.id}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">{emp.ism} {emp.familya}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase bg-blue-100 text-blue-700">{emp.lavozim}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-600">{emp.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
            <h3 className="text-xl font-black text-slate-900 mb-6">Yangi xodim</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Ism" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.ism} onChange={(e) => setFormData({...formData, ism: e.target.value})} />
              <input required placeholder="Familya" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.familya} onChange={(e) => setFormData({...formData, familya: e.target.value})} />
              <input required placeholder="Telefon" className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
              <select className="w-full px-4 py-3 bg-slate-50 border rounded-2xl" value={formData.lavozim} onChange={(e) => setFormData({...formData, lavozim: e.target.value})}>
                <option value="operator">Operator</option>
                <option value="shafyor">Shafyor</option>
                <option value="admin">Admin</option>
              </select>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 font-bold text-slate-400">Bekor</button>
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl shadow-lg">Saqlash</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
