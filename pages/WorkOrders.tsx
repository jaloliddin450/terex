
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, Plus, Clock, CheckCircle, AlertCircle, PlayCircle, 
  Loader2, X, Check, Calendar, User, MapPin, Truck, 
  CreditCard, MessageSquare, DollarSign, Layers, Hash, ExternalLink, Calculator, Edit3
} from 'lucide-react';
import { orderService } from '../services/orderService';
import { customerService } from '../services/customerService';
import { employeeService } from '../services/employeeService';
import { machineService } from '../services/machineService';
import { WorkOrder, Customer, Employee, OrderStatus, Machine } from '../types';

interface WorkOrdersProps {
  currentUser: Employee;
  pendingForm?: any;
  onStartSelection?: (type: 'customer' | 'driver' | 'machine', form: any) => void;
  clearPendingForm?: () => void;
}

export const WorkOrders: React.FC<WorkOrdersProps> = ({ currentUser, pendingForm, onStartSelection, clearPendingForm }) => {
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(!!pendingForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const getCurrentDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const initialFormState = {
    id: '',
    date: '',
    customerId: '',
    address: '',
    driverId: '',
    machineNumber: '',
    serviceType: 'Suv tashish',
    price: 0,
    trips: 1,
    totalAmount: 0,
    paidAmount: 0,
    balance: 0,
    status: 'Kutilmoqda',
    paymentStatus: 'To\'lanmagan',
    comment: ''
  };

  const [formData, setFormData] = useState(pendingForm || { ...initialFormState, date: getCurrentDateTime().replace(/\s/, 'T').slice(0, 16) });

  useEffect(() => {
    if (pendingForm) {
      setFormData(pendingForm);
      setIsModalOpen(true);
    }
  }, [pendingForm]);

  const loadData = async () => {
    setIsLoading(true);
    setOrders(orderService.getLocalOrders());
    setCustomers(customerService.getLocalCustomers());
    
    const [ordersData, custData, empData, machData] = await Promise.all([
      orderService.getAllOrders(),
      customerService.getAllCustomers(),
      employeeService.getAllEmployees(),
      machineService.getAllMachines()
    ]);

    setOrders(ordersData);
    setCustomers(custData);
    setEmployees(empData);
    setMachines(machData);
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

  const drivers = useMemo(() => 
    employees.filter(emp => emp.lavozim.toLowerCase() === 'shafyor'),
  [employees]);

  const handleFinancialChange = (field: 'price' | 'trips' | 'totalAmount' | 'paidAmount', value: string) => {
    const numValue = value === '' ? 0 : Number(value);
    
    setFormData((prev: any) => {
      const newState = { ...prev, [field]: numValue };
      
      if (field === 'price' || field === 'trips') {
        newState.totalAmount = (newState.price || 0) * (newState.trips || 0);
      } 
      else if (field === 'totalAmount') {
        if (newState.trips > 0) {
          newState.price = Math.round(newState.totalAmount / newState.trips);
        }
      }

      newState.balance = (newState.totalAmount || 0) - (newState.paidAmount || 0);
      if (newState.balance <= 0 && newState.totalAmount > 0) {
        newState.paymentStatus = 'To\'langan';
      } else if (newState.totalAmount > 0) {
        newState.paymentStatus = 'To\'lanmagan';
      }

      return newState;
    });
  };

  const handleEdit = (order: WorkOrder) => {
    setFormData({
      ...order,
      date: order.date.replace(/\s/, 'T').slice(0, 16)
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const isNew = !isEditing;
    const orderId = isNew ? generate5CharId() : formData.id;

    const newOrder: WorkOrder = {
      ...formData,
      id: orderId,
      date: formData.date.replace('T', ' '),
      operatorId: isNew ? currentUser.id : formData.operatorId,
      price: Number(formData.price) || 0,
      trips: Number(formData.trips) || 0,
      totalAmount: Number(formData.totalAmount) || 0,
      paidAmount: Number(formData.paidAmount) || 0,
      balance: Number(formData.balance) || 0,
      author: `${currentUser.ism} ${currentUser.familya}`,
      createdAt: getCurrentDateTime(),
      dataType: isNew ? 'yaratildi' : 'o\'zgarish'
    };

    const success = await orderService.addOrder(newOrder);
    if (success) {
      setOrders(prev => {
        const filtered = prev.filter(o => o.id !== newOrder.id);
        return [newOrder, ...filtered].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      });
      setIsModalOpen(false);
      setIsEditing(false);
      setFormData({ ...initialFormState, date: getCurrentDateTime().replace(/\s/, 'T').slice(0, 16) });
      if (clearPendingForm) clearPendingForm();
    }
    setIsSubmitting(false);
  };

  const StatusIcon = ({ status }: { status: string }) => {
    switch (status) {
      case 'Kutilmoqda': return <Clock className="w-4 h-4 text-slate-400" />;
      case 'Jarayonda': return <PlayCircle className="w-4 h-4 text-blue-500" />;
      case 'Yakunlandi': 
      case 'Bajarildi': return <CheckCircle className="w-4 h-4 text-emerald-500" />;
      case 'Bekor qilindi': return <AlertCircle className="w-4 h-4 text-rose-500" />;
      default: return <AlertCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  const filtered = orders.filter(o => 
    o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2 uppercase italic tracking-tight">
            <Layers className="text-blue-600" /> Ish buyurtmalari
          </h2>
          <p className="text-slate-500 text-sm">Oxirgi holatlar monitoringi</p>
        </div>
        <div className="flex w-full md:w-auto gap-3">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Buyurtma ID yoki manzil..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => { setIsEditing(false); setFormData({ ...initialFormState, date: getCurrentDateTime().replace(/\s/, 'T').slice(0, 16) }); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold transition-all shadow-lg shadow-blue-500/20"
          >
            <Plus size={18} /> Buyurtma
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading && orders.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <Loader2 className="animate-spin w-10 h-10 text-blue-500 mx-auto" />
            <p className="text-slate-400 mt-4 font-medium italic">Buyurtmalar yuklanmoqda...</p>
          </div>
        ) : filtered.map((order) => (
          <div key={order.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden group border-l-4 border-l-blue-500 relative">
            <button 
              onClick={() => handleEdit(order)}
              className="absolute top-4 right-4 p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all z-10 opacity-0 group-hover:opacity-100 shadow-sm"
              title="Tahrirlash"
            >
              <Edit3 size={16} />
            </button>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex flex-col">
                  <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block w-fit">#{order.id}</span>
                  {order.dataType === "o'zgarish" && <span className="text-[9px] text-amber-600 font-black uppercase mt-1">O'zgartirilgan</span>}
                </div>
                <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                  (order.status === 'Yakunlandi' || order.status === 'Bajarildi') ? 'bg-emerald-100 text-emerald-700' : 
                  order.status === 'Jarayonda' ? 'bg-blue-100 text-blue-700' : 
                  order.status === 'Bekor qilindi' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  <StatusIcon status={order.status} /> {order.status}
                </div>
              </div>
              
              <div className="space-y-3 mb-5">
                <div className="flex items-start gap-3">
                  <MapPin size={16} className="text-slate-400 mt-1 shrink-0" />
                  <p className="text-sm font-bold text-slate-800 leading-tight">{order.address}</p>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5"><Calendar size={14} /> {order.date}</div>
                  <div className="flex items-center gap-1.5"><Truck size={14} /> {order.machineNumber || 'Noma\'lum'}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-slate-50 p-3 rounded-2xl">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Xizmat</p>
                  <p className="text-xs font-bold text-slate-700 truncate">{order.serviceType}</p>
                </div>
                <div className="bg-blue-50/50 p-3 rounded-2xl">
                  <p className="text-[10px] font-black text-blue-400 uppercase mb-1">Qoldiq summa</p>
                  <p className={`text-xs font-black ${order.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {order.balance.toLocaleString()} UZS
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${order.paymentStatus === 'To\'langan' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{order.paymentStatus}</span>
                </div>
                <div className="text-[10px] italic font-bold text-slate-400 uppercase tracking-tighter text-right">
                  M: {order.author}<br/>
                  <span className="opacity-60">{order.totalAmount.toLocaleString()} UZS</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto animate-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-500/30">
                  {isEditing ? <Edit3 size={20} /> : <Plus size={20} />}
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase italic">
                  {isEditing ? `Buyurtmani tahrirlash (#${formData.id})` : 'Yangi ish buyurtmasi'}
                </h3>
              </div>
              <button onClick={() => { setIsModalOpen(false); setIsEditing(false); setFormData(initialFormState); if(clearPendingForm) clearPendingForm(); }} className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-400">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5 opacity-80">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sana va vaqt</label>
                <input
                  type="datetime-local"
                  readOnly={isEditing}
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold ${isEditing ? 'cursor-not-allowed bg-slate-100' : 'focus:ring-2 focus:ring-blue-500'}`}
                  value={formData.date}
                  onChange={(e) => !isEditing && setFormData({...formData, date: e.target.value})}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex justify-between">
                  Mijoz tanlash
                  {!isEditing && onStartSelection && (
                    <button type="button" onClick={() => onStartSelection('customer', formData)} className="text-blue-600 hover:underline flex items-center gap-1 font-bold lowercase">
                      Bo'limdan tanlash <ExternalLink size={10} />
                    </button>
                  )}
                </label>
                <select
                  disabled={isEditing}
                  required
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold ${isEditing ? 'cursor-not-allowed bg-slate-100' : 'focus:ring-2 focus:ring-blue-500'}`}
                  value={formData.customerId}
                  onChange={(e) => setFormData({...formData, customerId: e.target.value})}
                >
                  <option value="">Tanlang...</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.name} (#{c.id})</option>)}
                </select>
              </div>

              <div className="space-y-1.5 col-span-full">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ish manzili</label>
                <input
                  readOnly={isEditing}
                  required
                  className={`w-full px-4 py-3 border border-blue-100 rounded-2xl outline-none text-sm font-bold ${isEditing ? 'cursor-not-allowed bg-slate-100 text-slate-500' : 'bg-blue-50/30 focus:ring-2 focus:ring-blue-500'}`}
                  value={formData.address}
                  onChange={(e) => !isEditing && setFormData({...formData, address: e.target.value})}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex justify-between">
                  Shafyor
                  {!isEditing && onStartSelection && (
                    <button type="button" onClick={() => onStartSelection('driver', formData)} className="text-blue-600 hover:underline flex items-center gap-1 font-bold lowercase">
                      Bo'limdan tanlash <ExternalLink size={10} />
                    </button>
                  )}
                </label>
                <select
                  disabled={isEditing}
                  required
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold ${isEditing ? 'cursor-not-allowed bg-slate-100' : 'focus:ring-2 focus:ring-blue-500'}`}
                  value={formData.driverId}
                  onChange={(e) => setFormData({...formData, driverId: e.target.value})}
                >
                  <option value="">Tanlang...</option>
                  {drivers.map(d => <option key={d.id} value={d.id}>{d.ism} {d.familya}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex justify-between">
                  Mashina raqam
                  {!isEditing && onStartSelection && (
                    <button type="button" onClick={() => onStartSelection('machine', formData)} className="text-blue-600 hover:underline flex items-center gap-1 font-bold lowercase">
                      Bo'limdan tanlash <ExternalLink size={10} />
                    </button>
                  )}
                </label>
                <select
                  disabled={isEditing}
                  required
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold ${isEditing ? 'cursor-not-allowed bg-slate-100' : 'focus:ring-2 focus:ring-blue-500'}`}
                  value={formData.machineNumber}
                  onChange={(e) => setFormData({...formData, machineNumber: e.target.value})}
                >
                  <option value="">Tanlang...</option>
                  {machines.map(m => <option key={m.id} value={m.raqam}>{m.raqam} ({m.model})</option>)}
                </select>
              </div>

              <div className="space-y-1.5 col-span-full">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Xizmat turi</label>
                <select
                  disabled={isEditing}
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold ${isEditing ? 'cursor-not-allowed bg-slate-100' : 'focus:ring-2 focus:ring-blue-500'}`}
                  value={formData.serviceType}
                  onChange={(e) => setFormData({...formData, serviceType: e.target.value})}
                >
                  <option value="Suv tashish">Suv tashish</option>
                  <option value="Kanalizatsiya">Kanalizatsiya</option>
                  <option value="Quvurlarni tozalash">Quvurlarni tozalash</option>
                </select>
              </div>

              <div className="col-span-full grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-100/50 p-6 rounded-3xl border border-slate-200">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Narxi</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-3 rounded-2xl border text-sm font-black focus:ring-2 focus:ring-blue-500" 
                    placeholder="0"
                    value={formData.price || ''} 
                    onChange={(e) => handleFinancialChange('price', e.target.value)} 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reyslar</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-3 rounded-2xl border text-sm font-black focus:ring-2 focus:ring-blue-500" 
                    placeholder="0"
                    value={formData.trips || ''} 
                    onChange={(e) => handleFinancialChange('trips', e.target.value)} 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest ml-1">Jami summa</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-3 rounded-2xl border border-blue-200 bg-white text-blue-700 text-sm font-black shadow-inner" 
                    placeholder="0"
                    value={formData.totalAmount || ''} 
                    onChange={(e) => handleFinancialChange('totalAmount', e.target.value)} 
                  />
                </div>
                
                <div className="space-y-1.5 col-span-1 md:col-span-2">
                  <label className="text-[10px] font-black text-emerald-600 uppercase tracking-widest ml-1">To'langan summa</label>
                  <div className="relative">
                    <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500" />
                    <input 
                      type="number" 
                      className="w-full pl-11 pr-4 py-3 rounded-2xl border border-emerald-200 bg-white text-emerald-700 text-sm font-black shadow-inner focus:ring-2 focus:ring-emerald-500 outline-none" 
                      placeholder="0"
                      value={formData.paidAmount || ''} 
                      onChange={(e) => handleFinancialChange('paidAmount', e.target.value)} 
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-rose-600 uppercase tracking-widest ml-1">Qoldiq</label>
                  <div className="relative">
                    <Calculator size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500" />
                    <input 
                      type="number" 
                      readOnly
                      className="w-full pl-11 pr-4 py-3 rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 text-sm font-black outline-none cursor-default" 
                      value={formData.balance || 0} 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Buyurtma holati</label>
                <select
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold focus:ring-2 focus:ring-blue-500"
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="Kutilmoqda">Kutilmoqda</option>
                  <option value="Jarayonda">Jarayonda</option>
                  <option value="Bajarildi">Bajarildi</option>
                  <option value="Yakunlandi">Yakunlandi</option>
                  <option value="Bekor qilindi">Bekor qilindi</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">To'lov holati</label>
                <select
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm font-bold focus:ring-2 focus:ring-blue-500"
                  value={formData.paymentStatus}
                  onChange={(e) => setFormData({...formData, paymentStatus: e.target.value})}
                >
                  <option value="To'lanmagan">To'lanmagan</option>
                  <option value="To'langan">To'langan</option>
                  <option value="Qisman to'langan">Qisman to'langan</option>
                </select>
              </div>

              <div className="space-y-1.5 col-span-full">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Izoh (Komentariya)</label>
                <textarea 
                  rows={2} 
                  placeholder="Xizmat haqida qo'shimcha ma'lumotlar..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none text-sm focus:ring-2 focus:ring-blue-500" 
                  value={formData.comment} 
                  onChange={(e) => setFormData({...formData, comment: e.target.value})} 
                />
              </div>

              <div className="col-span-full bg-slate-900 p-6 rounded-3xl flex items-center justify-between text-white shadow-xl">
                <div>
                  <p className="text-[10px] font-black uppercase opacity-70">Operatsiya turi</p>
                  <p className="text-xl font-bold italic">
                    {isEditing ? "O'zgarish sifatida saqlash" : "Yangi buyurtma yaratish"}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={isSubmitting} className="px-10 py-3 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 flex items-center gap-2 active:scale-95 transition-all shadow-lg shadow-blue-500/20">
                    {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <><Check size={20} /> Tasdiqlash</>}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
