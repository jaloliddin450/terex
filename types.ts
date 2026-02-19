
export enum OrderStatus {
  PENDING = 'Kutilmoqda',
  IN_PROGRESS = 'Jarayonda',
  COMPLETED = 'Yakunlandi',
  BAJARILDI = 'Bajarildi',
  CANCELLED = 'Bekor qilindi'
}

export interface Employee {
  id: string;
  ism: string;
  familya: string;
  phone: string;
  password?: string;
  lavozim: string;
}

export interface Machine {
  id: string;
  raqam: string;
  model: string;
  hajmi: string;
  xizmatTuri: string;
  muallif: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  type: string;
  leadSource: string;
  objectName: string;
  author: string;
}

export interface WorkOrder {
  id: string;            // buyurtma id
  date: string;          // buyurtma sanasi
  operatorId: string;    // operator id
  customerId: string;    // mijoz id
  address: string;       // buyurtma manzili
  driverId: string;      // shafyor id
  machineNumber: string; // mashina raqam
  serviceType: string;   // xizmat turi
  price: number;         // xizmat narxi
  trips: number;         // reyslar soni
  totalAmount: number;   // buyurtma summasi
  paidAmount: number;    // to'langan buyurtma summasi
  balance: number;       // qoldiq
  status: string;        // buyurtma xolati
  paymentStatus: string; // to'lov holati
  comment: string;       // komentariya
  author: string;        // muallif
  createdAt: string;     // data time
  dataType: string;      // data type (yaratildi, o'zgartirildi va h.k.)
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
}
