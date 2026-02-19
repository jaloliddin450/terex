
import { WorkOrder } from '../types';

const ORDER_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyFh_CkiNs7KPQDcmfmVXyP1OKq88FaP2gTFSANsMryPcyCl8ucNtIv-qIRUufVYmc/exec';
const STORAGE_KEY = 'terex_orders_cache';

export const orderService = {
  getLocalOrders(): WorkOrder[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveToLocal(orders: WorkOrder[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  },

  async getAllOrders(): Promise<WorkOrder[]> {
    try {
      const response = await fetch(`${ORDER_SCRIPT_URL}?action=getOrders`);
      const rawData = await response.json();
      
      const allRows: WorkOrder[] = rawData.map((item: any) => ({
        id: String(item['buyurtma id'] || ''),
        date: String(item['buyurtma sanasi'] || ''),
        operatorId: String(item['operator id'] || ''),
        customerId: String(item['mijoz id'] || ''),
        address: String(item['buyurtma manzili'] || ''),
        driverId: String(item['shafyor id'] || ''),
        machineNumber: String(item['mashina raqam'] || ''),
        serviceType: String(item['xizmat turi'] || ''),
        price: Number(item['xizmat narxi'] || 0),
        trips: Number(item['reyslar soni'] || 0),
        totalAmount: Number(item['buyurtma summasi'] || 0),
        paidAmount: Number(item['to\'langan buyurtma summasi'] || 0),
        balance: Number(item['qoldiq'] || 0),
        status: String(item['buyurtma xolati'] || ''),
        paymentStatus: String(item['to\'lov holati'] || ''),
        comment: String(item['komentariya'] || ''),
        author: String(item['muallif'] || ''),
        createdAt: String(item['data time'] || ''),
        dataType: String(item['data type'] || '')
      }));

      // Har bir 'buyurtma id' uchun eng oxirgi (oxirgi yaratilgan) qatorni olish
      const latestOrdersMap = new Map<string, WorkOrder>();
      
      // Ro'yxatni vaqt bo'yicha tartiblaymiz yoki shunchaki oxirgi kelganini olamiz (Sheets tartibi bo'yicha)
      allRows.forEach(row => {
        // Agar ID avval uchragan bo'lsa, uni yangisiga almashtiramiz (Sheetsda yangi qatorlar pastda bo'ladi)
        latestOrdersMap.set(row.id, row);
      });

      const uniqueLatestOrders = Array.from(latestOrdersMap.values());
      // Ko'rsatishda eng yangilari tepada bo'lishi uchun teskari tartiblaymiz
      uniqueLatestOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      this.saveToLocal(uniqueLatestOrders);
      return uniqueLatestOrders;
    } catch (error) {
      console.error('Buyurtmalarni olishda xatolik:', error);
      return this.getLocalOrders();
    }
  },

  async addOrder(order: WorkOrder): Promise<boolean> {
    // Local keshni yangilash
    const current = this.getLocalOrders();
    // Agar bu o'zgarish bo'lsa, eski versiyani o'chirib yangisini qo'shamiz (UI uchun)
    const filtered = current.filter(o => o.id !== order.id);
    this.saveToLocal([order, ...filtered]);

    try {
      const payload = {
        'buyurtma id': order.id,
        'buyurtma sanasi': order.date,
        'operator id': order.operatorId,
        'mijoz id': order.customerId,
        'buyurtma manzili': order.address,
        'shafyor id': order.driverId,
        'mashina raqam': order.machineNumber,
        'xizmat turi': order.serviceType,
        'xizmat narxi': order.price,
        'reyslar soni': order.trips,
        'buyurtma summasi': order.totalAmount,
        'to\'langan buyurtma summasi': order.paidAmount,
        'qoldiq': order.balance,
        'buyurtma xolati': order.status,
        'to\'lov holati': order.paymentStatus,
        'komentariya': order.comment,
        'muallif': order.author,
        'data time': order.createdAt,
        'data type': order.dataType
      };

      await fetch(ORDER_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      
      return true;
    } catch (error) {
      console.error('Buyurtma saqlashda xatolik:', error);
      return false;
    }
  }
};
