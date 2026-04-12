import { create } from 'zustand';
import type { Rol } from '../api/authApi';

// --- Auth store (token Firebase + rol) ---
interface AuthState {
  token: string | null;
  rol: Rol | null;
  setToken: (token: string | null) => void;
  setRol: (rol: Rol | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  rol: null,
  setToken: (token) => set({ token }),
  setRol: (rol) => set({ rol }),
  clearAuth: () => set({ token: null, rol: null }),
}));
