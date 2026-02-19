
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Customers } from './pages/Customers';
import { WorkOrders } from './pages/WorkOrders';
import { Inventory } from './pages/Inventory';
import { AIAssistant } from './pages/AIAssistant';
import { Employees } from './pages/Employees';
import { Machines } from './pages/Machines';
import { Login } from './pages/Login';
import { Employee, Customer, Machine } from './types';

export interface SelectionState {
  type: 'customer' | 'driver' | 'machine' | null;
  activeOrderForm?: any;
}

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'customers' | 'orders' | 'inventory' | 'ai' | 'employees' | 'machines'>('dashboard');
  
  // Buyurtma formasi holatini vaqtinchalik saqlash va tanlov rejimi
  const [selectionState, setSelectionState] = useState<SelectionState>({ type: null });

  useEffect(() => {
    const savedUser = localStorage.getItem('terex_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLoginSuccess = (user: Employee) => {
    setCurrentUser(user);
    localStorage.setItem('terex_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('terex_user');
    setCurrentPage('dashboard');
  };

  const startSelection = (type: SelectionState['type'], currentForm: any) => {
    setSelectionState({ type, activeOrderForm: currentForm });
    if (type === 'customer') setCurrentPage('customers');
    if (type === 'driver') setCurrentPage('employees');
    if (type === 'machine') setCurrentPage('machines');
  };

  const finishSelection = (data: Customer | Employee | Machine) => {
    const updatedForm = { ...selectionState.activeOrderForm };
    
    if (selectionState.type === 'customer') {
      const c = data as Customer;
      updatedForm.customerId = c.id;
      updatedForm.address = c.address;
    } else if (selectionState.type === 'driver') {
      const e = data as Employee;
      updatedForm.driverId = e.id;
    } else if (selectionState.type === 'machine') {
      const m = data as Machine;
      updatedForm.machineNumber = m.raqam;
    }

    setSelectionState({ type: null, activeOrderForm: updatedForm });
    setCurrentPage('orders');
    // WorkOrders sahifasi ochilganda modalni avtomatik ochish App ichidan boshqarilmaydi, 
    // lekin state orqali WorkOrders komponentiga uzatamiz.
  };

  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'customers': return (
        <Customers 
          currentUser={currentUser} 
          selectionMode={selectionState.type === 'customer'} 
          onSelect={finishSelection} 
        />
      );
      case 'orders': return (
        <WorkOrders 
          currentUser={currentUser} 
          pendingForm={selectionState.activeOrderForm} 
          onStartSelection={startSelection}
          clearPendingForm={() => setSelectionState({ type: null })}
        />
      );
      case 'inventory': return <Inventory />;
      case 'ai': return <AIAssistant />;
      case 'employees': return (
        <Employees 
          selectionMode={selectionState.type === 'driver'} 
          onSelect={finishSelection} 
        />
      );
      case 'machines': return (
        <Machines 
          currentUser={currentUser} 
          selectionMode={selectionState.type === 'machine'} 
          onSelect={finishSelection} 
        />
      );
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900">
      <Layout activePage={currentPage} onNavigate={setCurrentPage} currentUser={currentUser} onLogout={handleLogout}>
        {renderPage()}
      </Layout>
    </div>
  );
};

export default App;
