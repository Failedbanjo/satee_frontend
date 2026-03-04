/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Cliente Axios centralizado con interceptores.
 * Corregido para no interrumpir el flujo de mensajes en el Login.
 */
import axios from 'axios';

export const API_URL = 'https://satee-backend.onrender.com/satee_backend-1.0-SNAPSHOT/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Interceptor de Petición (Envío de Token)
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Interceptor de Respuesta (Manejo de Sesión Expirada)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Si el backend devuelve 401 (No autorizado)
        if (error.response && error.response.status === 401) {

            // Verificamos si la petición que falló NO es el login
            const esLogin = error.config.url.includes('/auth/login');

            if (!esLogin) {
                console.warn("Sesión expirada. Limpiando y redirigiendo...");
                localStorage.clear();
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;