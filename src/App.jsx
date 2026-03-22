/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Archivo principal de rutas de SATEE Frontend.
 * Gestiona la navegación entre todos los módulos del sistema con validación de seguridad,
 * incluyendo el nuevo módulo gerencial de auditoría de inventario.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import RecuperarPassword from './pages/RecuperarPassword';
import Dashboard from './pages/Dashboard';
import RegistroEquipo from './pages/RegistroEquipo';
import Facturacion from './pages/Facturacion';
import CambiarPassword from './pages/CambiarPassword';
import Reparaciones from './pages/Reparaciones';
import Inventario from './pages/Inventario';
import Empleados from './pages/Empleados';
import AuditoriaInventario from './pages/AuditoriaInventario';

// Verifica si hay sesión antes de mostrar un componente
const RutaProtegida = ({ children }) => {
    const token = sessionStorage.getItem('token');

    // Si no hay token en sessionStorage, lo devuelve al login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Si todo está bien, lo deja pasar a la vista solicitada
    return children;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* --- Rutas Públicas --- */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/recuperar" element={<RecuperarPassword />} />

                {/* --- Rutas Privadas / Módulos --- */}
                {/* Cada vista privada ahora está protegida por RutaProtegida */}
                <Route path="/dashboard" element={<RutaProtegida><Dashboard /></RutaProtegida>} />
                <Route path="/registro-equipo" element={<RutaProtegida><RegistroEquipo /></RutaProtegida>} />
                <Route path="/facturacion" element={<RutaProtegida><Facturacion /></RutaProtegida>} />
                <Route path="/cambiar-password" element={<RutaProtegida><CambiarPassword /></RutaProtegida>} />
                <Route path="/reparaciones" element={<RutaProtegida><Reparaciones /></RutaProtegida>} />
                <Route path="/inventario" element={<RutaProtegida><Inventario /></RutaProtegida>} />
                <Route path="/empleados" element={<RutaProtegida><Empleados /></RutaProtegida>} />

                {/* NUEVA RUTA: Auditoría de consumo de materiales */}
                <Route path="/auditoria" element={<RutaProtegida><AuditoriaInventario /></RutaProtegida>} />

                {/* Ruta por defecto para URLs no encontradas */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;