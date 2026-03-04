/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Cliente Axios centralizado con interceptores para seguridad JWT.
 * Maneja automáticamente el envío de tokens y la redirección por expiración.
 */
import axios from 'axios';

// 1. URL base centralizada (usando tu ruta específica de WildFly en Render)
export const API_URL = 'https://satee-backend.onrender.com/satee_backend-1.0-SNAPSHOT/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// 2. INTERCEPTOR DE PETICIÓN: El "automatizador" de seguridad
api.interceptors.request.use(
    (config) => {
        // Extraemos el token del almacenamiento local
        const token = localStorage.getItem('token');

        if (token) {
            // Adjuntamos el token en la cabecera Bearer que espera el JwtFilter de Java
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 3. INTERCEPTOR DE RESPUESTA: El "guardia" del frontend
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Si el backend devuelve 401, el token expiró o es inválido
        if (error.response && error.response.status === 401) {
            console.warn("Sesión expirada o no autorizada. Redirigiendo...");
            localStorage.clear();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;