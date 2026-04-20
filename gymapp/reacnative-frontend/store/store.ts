import { create } from 'zustand';
import type { Rol } from '../api/authApi';

// --- Auth store (token Firebase + rol) ---
interface AuthState {
  token: string | null;
  rol: Rol | null;
  userId: string | null;
  setToken: (token: string | null) => void;
  setRol: (rol: Rol | null) => void;
  setUserId: (userId: string | null) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  rol: null,
  userId: null,
  setToken: (token) => set({ token }),
  setRol: (rol) => set({ rol }),
  setUserId: (userId) => set({ userId }),
  clearAuth: () => set({ token: null, rol: null, userId: null }),
}));
