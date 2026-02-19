
import { Employee } from '../types';

const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxHVSSG_epjrcKl-H2EjerB-or9q4AaFSKH08DfpF3BFbTDBagT3nh8YSTWguJCby5l7g/exec';

export const sheetService = {
  // Barcha xodimlarni olish
  async getEmployees(): Promise<Employee[]> {
    try {
      const response = await fetch(`${SCRIPT_URL}?action=getEmployees`);
      const rawData = await response.json();
      
      return rawData.map((item: any) => ({
        id: String(item.id || ''),
        ism: String(item.ism || ''),
        familya: String(item.familya || ''),
        phone: String(item['telefon nomer'] || ''),
        password: String(item.parol || ''),
        lavozim: String(item.lavozim || '')
      }));
    } catch (error) {
      console.error('Xodimlarni olishda xatolik:', error);
      return [];
    }
  },

  // Yangi xodim qo'shish - Apps Script sarlavhalariga mos ravishda yuborish
  async addEmployee(employee: Employee): Promise<boolean> {
    try {
      // Apps Script faqat JSON dagi kalitlarni sarlavhalar bilan solishtiradi.
      // Shuning uchun wrapper (action/data) kerak emas.
      const payload = {
        id: employee.id,
        ism: employee.ism,
        familya: employee.familya,
        'telefon nomer': employee.phone, 
        parol: employee.password,         
        lavozim: employee.lavozim
      };

      await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // Google Apps Script POST uchun no-cors talab qiladi
        headers: {
          'Content-Type': 'text/plain;charset=utf-8', // text/plain CORS muammolarini kamaytiradi
        },
        body: JSON.stringify(payload)
      });
      
      return true;
    } catch (error) {
      console.error('Xodim qo\'shishda xatolik:', error);
      return false;
    }
  },

  // Loginni tekshirish
  async verifyLogin(phone: string, pass: string): Promise<Employee | null> {
    try {
      const employees = await this.getEmployees();
      const cleanInputPhone = phone.replace(/\D/g, '');
      
      const user = employees.find(e => {
        const cleanSheetPhone = String(e.phone).replace(/\D/g, '');
        return cleanSheetPhone === cleanInputPhone && String(e.password) === String(pass);
      });
      
      return user || null;
    } catch (error) {
      console.error('Login xatoligi:', error);
      return null;
    }
  }
};
