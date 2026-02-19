
import { Customer } from '../types';

const CUSTOMER_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyrOKyUz1nMEbj1gc3xh_Zmu-crsgbPCnPSO1RdT2sG_7BKp8VB-M0NFOMMvB2Kzbea6g/exec';
const STORAGE_KEY = 'terex_customers_cache';

export const customerService = {
  // Mahalliy keshdan olish
  getLocalCustomers(): Customer[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Mahalliy keshga saqlash
  saveToLocal(customers: Customer[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  },

  // Barcha mijozlarni olish (Cloud Sync)
  async getAllCustomers(): Promise<Customer[]> {
    try {
      const response = await fetch(`${CUSTOMER_SCRIPT_URL}?action=getCustomers`);
      const rawData = await response.json();
      
      const customers: Customer[] = rawData.map((item: any) => ({
        id: String(item.id || ''),
        name: String(item['ism-familya'] || ''),
        phone: String(item['telefon nomer'] || ''),
        address: String(item.manzil || ''),
        type: String(item['mijoz turi'] || 'Shaxsiy'),
        leadSource: String(item['lid manbasi'] || ''),
        objectName: String(item['obyekt nomi'] || ''),
        author: String(item.muallif || '')
      }));

      this.saveToLocal(customers);
      return customers;
    } catch (error) {
      console.error('Mijozlarni olishda xatolik:', error);
      return this.getLocalCustomers();
    }
  },

  // Yangi mijoz qo'shish
  async addCustomer(customer: Customer): Promise<boolean> {
    // 1. Local first
    const current = this.getLocalCustomers();
    this.saveToLocal([customer, ...current]);

    // 2. Cloud sync
    try {
      const payload = {
        id: customer.id,
        'ism-familya': customer.name,
        'telefon nomer': customer.phone,
        manzil: customer.address,
        'mijoz turi': customer.type,
        'lid manbasi': customer.leadSource,
        'obyekt nomi': customer.objectName,
        muallif: customer.author
      };

      await fetch(CUSTOMER_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      
      return true;
    } catch (error) {
      console.error('Mijoz qo\'shishda xatolik:', error);
      return false;
    }
  }
};
