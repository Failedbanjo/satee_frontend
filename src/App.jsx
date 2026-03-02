/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 01/03/2026
 * descripción: Archivo principal de rutas de SATEE Frontend.
 * Gestiona la navegación entre todos los módulos del sistema.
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

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* --- Rutas Públicas --- */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/recuperar" element={<RecuperarPassword />} />

                {/* --- Rutas Privadas / Módulos --- */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/registro-equipo" element={<RegistroEquipo />} />
                <Route path="/facturacion" element={<Facturacion />} />
                <Route path="/cambiar-password" element={<CambiarPassword />} />
                <Route path="/reparaciones" element={<Reparaciones />} />
                <Route path="/inventario" element={<Inventario />} />
                <Route path="/empleados" element={<Empleados />} />

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;