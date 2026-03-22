/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Cliente Axios centralizado con interceptores.
 * Corregido para no interrumpir el flujo de mensajes en el Login.
 */
import axios from 'axios';

//export const API_URL = 'http://localhost:8080/satee_backend-1.0-SNAPSHOT/api'; // Usa esta para pruebas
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
        // Obtenemos el token de sessionStorage
        const token = sessionStorage.getItem('token');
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
        if (error.response && error.response.status === 401) {

            const esLogin = error.config.url.includes('/auth/login');

            if (!esLogin) {
                console.warn("Sesión expirada. Limpiando y redirigiendo...");
                // Limpiamos sessionStorage al detectar error 401
                sessionStorage.clear();
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;