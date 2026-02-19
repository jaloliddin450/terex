
import { Machine } from '../types';

const MACHINE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwxFJX_Asu1RdG54n7EkJ00R7IKVoXKiVO9obR9mLcLtxAPqR6BwBNGUx7XF8mcNxMXLw/exec';
const STORAGE_KEY = 'terex_machines_cache';

export const machineService = {
  // Mahalliy keshdan olish
  getLocalMachines(): Machine[] {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  // Mahalliy keshga saqlash
  saveToLocal(machines: Machine[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(machines));
  },

  // Barcha mashinalarni olish (Cloud Sync)
  async getAllMachines(): Promise<Machine[]> {
    try {
      const response = await fetch(`${MACHINE_SCRIPT_URL}?action=getMachines`);
      const rawData = await response.json();
      
      const machines: Machine[] = rawData.map((item: any) => ({
        id: String(item.id || Math.random()),
        raqam: String(item['mashina raqam'] || ''),
        model: String(item.madel || ''),
        hajmi: String(item.hajmi || ''),
        xizmatTuri: String(item['xizmat turi'] || ''),
        muallif: String(item.muallif || '')
      }));

      this.saveToLocal(machines);
      return machines;
    } catch (error) {
      console.error('Mashinalarni olishda xatolik:', error);
      return this.getLocalMachines();
    }
  },

  // Yangi mashina qo'shish
  async addMachine(machine: Machine): Promise<boolean> {
    // 1. Local first
    const current = this.getLocalMachines();
    this.saveToLocal([machine, ...current]);

    // 2. Cloud sync
    try {
      const payload = {
        id: machine.id,
        'mashina raqam': machine.raqam,
        madel: machine.model,
        hajmi: machine.hajmi,
        'xizmat turi': machine.xizmatTuri,
        muallif: machine.muallif
      };

      await fetch(MACHINE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      
      return true;
    } catch (error) {
      console.error('Mashina qo\'shishda xatolik:', error);
      return false;
    }
  }
};
