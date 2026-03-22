/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Módulo administrativo para auditoría de salidas de inventario.
 * Estilo corporativo formal, sin caracteres especiales.
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const AuditoriaInventario = () => {
    const [historial, setHistorial] = useState([]);
    const [cargando, setCargando] = useState(true);
    const navigate = useNavigate();

    const rolUsuario = sessionStorage.getItem('rolUsuario') || '';

    useEffect(() => {
        // Restricción de seguridad: Solo gerencia puede ver este módulo
        if (rolUsuario !== 'PROPIETARIO') {
            Swal.fire('Acceso Denegado', 'No cuenta con los permisos gerenciales para visualizar esta auditoría.', 'error')
                .then(() => navigate('/dashboard'));
            return;
        }
        cargarAuditoria();
    }, [rolUsuario, navigate]);

    const cargarAuditoria = async () => {
        setCargando(true);
        try {
            const res = await api.get('/historial');
            setHistorial(res.data);
        } catch (error) {
            Swal.fire('Error del Sistema', 'No se pudo cargar la información de auditoría.', 'error');
        } finally {
            setCargando(false);
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #e2e8f0', paddingBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h2 style={{ color: '#0f172a', margin: 0, fontSize: '1.8rem' }}>Auditoría de Consumo de Materiales</h2>
                    <Link to="/dashboard" className="btn btn-secondary">Volver al Panel</Link>
                </div>
            </div>

            {cargando ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#64748b', fontSize: '1.2rem' }}>Sincronizando base de datos...</div>
            ) : (
                <div className="table-container">
                    <table className="modern-table">
                        <thead>
                        <tr>
                            <th>Nº ORDEN</th>
                            <th>MATERIAL / REPUESTO</th>
                            <th style={{ textAlign: 'center' }}>CANTIDAD</th>
                            <th style={{ textAlign: 'right' }}>VALOR UNITARIO</th>
                            <th style={{ textAlign: 'right' }}>SUBTOTAL FACTURADO</th>
                        </tr>
                        </thead>
                        <tbody>
                        {historial.map((registro) => (
                            <tr key={registro.id}>
                                <td style={{ fontWeight: '700', color: '#2563eb' }}>
                                    ORD-{String(registro.equipoId).padStart(5, '0')}
                                </td>
                                <td style={{ fontWeight: '600', color: '#0f172a' }}>
                                    {registro.nombreRepuesto}
                                </td>
                                <td style={{ textAlign: 'center', color: '#475569' }}>
                                    {registro.cantidad} ud.
                                </td>
                                <td style={{ textAlign: 'right', color: '#475569' }}>
                                    ${parseFloat(registro.precioUnitario).toFixed(2)}
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: '700', color: '#059669' }}>
                                    ${parseFloat(registro.subtotal).toFixed(2)}
                                </td>
                            </tr>
                        ))}
                        {historial.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ padding: '50px', textAlign: 'center', color: '#64748b', fontSize: '1.1rem' }}>
                                    El registro de auditoría se encuentra vacío.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AuditoriaInventario;