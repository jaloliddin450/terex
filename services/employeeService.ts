
import { Employee } from '../types';
import { sheetService } from './sheetService';

const STORAGE_KEY = 'terex_employees_cache';

// Super adminni aniqlash uchun yordamchi funksiya
export const isSuperAdmin = (role: string): boolean => {
  if (!role) return false;
  const cleanRole = role.toLowerCase().replace(/\s/g, '');
  return cleanRole === 'superadmin';
};

export const employeeService = {
  // Mahalliy xotiradagi xodimlarni olish (Super adminlarsiz)
  getLocalEmployees(): Employee[] {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    try {
      const employees: Employee[] = JSON.parse(data);
      return employees.filter(emp => !isSuperAdmin(emp.lavozim));
    } catch (e) {
      return [];
    }
  },

  // Mahalliy xotiraga saqlash
  saveToLocal(employees: Employee[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
  },

  // Barcha xodimlarni olish (Cloud Sync bilan)
  async getAllEmployees(): Promise<Employee[]> {
    try {
      const cloudData = await sheetService.getEmployees();
      if (cloudData && cloudData.length > 0) {
        this.saveToLocal(cloudData);
        // Faqat oddiy xodimlarni UI-ga qaytaramiz
        return cloudData.filter(emp => !isSuperAdmin(emp.lavozim));
      }
    } catch (error) {
      console.warn("Bulut bilan bog'lanib bo'lmadi.");
    }
    
    return this.getLocalEmployees();
  },

  // Yangi xodim qo'shish
  async addEmployee(employee: Employee): Promise<boolean> {
    // Xavfsizlik: UI orqali superadmin qo'shishni taqiqlash
    if (isSuperAdmin(employee.lavozim)) return false;

    const currentData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    this.saveToLocal([employee, ...currentData]);

    try {
      return await sheetService.addEmployee(employee);
    } catch (error) {
      console.error("Bulutga saqlashda xatolik:", error);
      return false;
    }
  }
};
