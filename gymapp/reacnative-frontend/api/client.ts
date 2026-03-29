import axios from 'axios';

// Cambia esta URL según tu entorno:
// - Emulador Android:   http://10.0.2.2:8080
// - Simulador iOS/Web:  http://localhost:8080
// - Dispositivo físico: http://<IP_DE_TU_MÁQUINA>:8080
export const BASE_URL = 'http://10.0.2.2:8080';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/** Añade el token Bearer a una petición */
export function withAuth(token: string) {
  return {
    headers: { Authorization: `Bearer ${token}` },
  };
}
