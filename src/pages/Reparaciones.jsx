/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Centro de Control Operativo. Diseño responsivo.
 */

import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../services/api';

const Reparaciones = () => {
    const [equipos, setEquipos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [searchParams] = useSearchParams();
    const modo = searchParams.get('modo') || 'personal';
    const tecnico = localStorage.getItem('usuarioLogueado') || '';
    const rol = localStorage.getItem('rolUsuario') || '';
    const tituloVista = modo === 'global' ? 'Monitorización General de Taller (Nivel Administrativo)' : 'Gestión de Asignaciones Personales (Nivel Operativo)';

    const cargarReparaciones = async (termino = '') => {
        setCargando(true);
        try {
            const url = `${API_URL}/equipos?modo=${modo}&tecnico=${tecnico}&rol=${rol}${termino ? `&q=${encodeURIComponent(termino)}` : ''}`;
            const res = await fetch(url);
            if (res.ok) {
                const datos = await res.json();
                setEquipos(datos);
            }
        } catch (error) {
            Swal.fire('Fallo del sistema', 'No hay respuesta del backend', 'error');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarReparaciones();
    }, [modo]);

    const manejarBusqueda = (e) => {
        e.preventDefault();
        cargarReparaciones(busqueda);
    };

    const limpiarBusqueda = () => {
        setBusqueda('');
        cargarReparaciones('');
    };

    const guardarDiagnostico = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_URL}/equipos/${equipoSeleccionado.id}/diagnostico`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(equipoSeleccionado)
            });
            if (res.ok) {
                Swal.fire({ title: 'Expediente Actualizado', text: 'El estado operativo ha sido registrado en el sistema central.', icon: 'success', timer: 2000, showConfirmButton: false });
                setEquipoSeleccionado(null);
                cargarReparaciones();
            }
        } catch (error) {
            Swal.fire('Error', 'No fue posible registrar los datos técnicos', 'error');
        }
    };

    const getBadgeStyle = (estado) => {
        const base = { padding: '6px 12px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '700', display: 'inline-block' };
        if (estado === 'Listo') return { ...base, background: '#dcfce7', color: '#166534' };
        if (estado === 'En Proceso' || estado === 'En Revisión') return { ...base, background: '#dbeafe', color: '#1e40af' };
        return { ...base, background: '#fef3c7', color: '#b45309' };
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1600px', margin: '0 auto', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '30px', borderBottom: '1px solid #e2e8f0', paddingBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h2 style={{ color: '#0f172a', margin: 0, fontSize: '1.8rem' }}>{tituloVista}</h2>
                    <Link to="/dashboard" className="btn btn-secondary">Volver al Panel</Link>
                </div>
            </div>

            <div className="modern-card" style={{ marginBottom: '30px' }}>
                <form onSubmit={manejarBusqueda} style={{ display: 'flex', gap: '16px', maxWidth: '800px', flexWrap: 'wrap' }}>
                    <input type="text" placeholder="Criterio de búsqueda: Documento de Identidad o Apellidos del Cliente..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="form-input" style={{ flexGrow: 1 }} />
                    <button type="submit" className="btn" style={{ background: '#0f172a', color: 'white' }}>Localizar Expediente</button>
                    {busqueda && ( <button type="button" onClick={limpiarBusqueda} className="btn btn-secondary">Restablecer</button> )}
                </form>
            </div>

            {cargando ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#64748b', fontSize: '1.2rem' }}>Sincronizando expedientes técnicos...</div>
            ) : (
                <div className="table-container">
                    <table className="modern-table">
                        <thead>
                        <tr>
                            <th>ID CASO</th>
                            <th>DATOS DEL CLIENTE</th>
                            <th>DETALLES DEL EQUIPO</th>
                            <th style={{ textAlign: 'center' }}>FASE ACTUAL</th>
                            <th style={{ textAlign: 'center' }}>GESTIÓN OPERATIVA</th>
                        </tr>
                        </thead>
                        <tbody>
                        {equipos.map((eq) => (
                            <tr key={eq.id}>
                                <td style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>{String(eq.id).padStart(5, '0')}</td>
                                <td>
                                    <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{eq.nombresCliente} {eq.apellidosCliente}</div>
                                    <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '4px' }}>DOC: {eq.cedulaCliente}</div>
                                </td>
                                <td style={{ maxWidth: '400px' }}>
                                    <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{eq.tipoEquipo} {eq.marca} {eq.modelo}</div>
                                    <div style={{ fontSize: '0.95rem', color: '#475569', fontStyle: 'italic', marginTop: '6px', lineHeight: '1.4' }}>"{eq.problemaReportado}"</div>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <span style={getBadgeStyle(eq.estado)}>{eq.estado.toUpperCase()}</span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    {eq.estado !== 'Listo' ? (
                                        <button onClick={() => setEquipoSeleccionado(eq)} className="btn" style={{ background: 'transparent', color: '#2563eb', border: '1px solid #bfdbfe' }}>Actualizar Expediente</button>
                                    ) : (
                                        <span style={{ color: '#059669', fontSize: '0.95rem', fontWeight: '600', display: 'inline-block' }}>Proceso Completado</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {equipos.length === 0 && (
                            <tr><td colSpan="5" style={{ padding: '50px', textAlign: 'center', color: '#64748b', fontSize: '1.1rem' }}>No existen órdenes activas bajo estos parámetros.</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}

            {equipoSeleccionado && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
                    <div className="modern-card" style={{ width: '100%', maxWidth: '800px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '30px', color: '#0f172a', fontSize: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' }}>Expediente Técnico del Caso #{String(equipoSeleccionado.id).padStart(5, '0')}</h3>

                        <div style={{ background: '#f8fafc', padding: '20px', borderLeft: '4px solid #0f172a', marginBottom: '30px', borderRadius: '4px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                            <div style={{ gridColumn: '1 / -1', marginBottom: '10px' }}>
                                <span style={{ color: '#64748b', display: 'block', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 'bold' }}>Hardware:</span>
                                <strong style={{ color: '#0f172a', fontSize: '1.1rem' }}>{equipoSeleccionado.tipoEquipo} {equipoSeleccionado.marca} {equipoSeleccionado.modelo}</strong>
                            </div>
                            <div>
                                <span style={{ color: '#64748b', display: 'block', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 'bold' }}>Cliente:</span>
                                <span style={{ color: '#0f172a' }}>{equipoSeleccionado.nombresCliente} {equipoSeleccionado.apellidosCliente}</span>
                            </div>
                            <div style={{ gridColumn: '1 / -1', marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #e2e8f0' }}>
                                <span style={{ color: '#64748b', display: 'block', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: '5px' }}>Causa de ingreso reportada:</span>
                                <em style={{ color: '#dc2626', fontSize: '1.05rem' }}>"{equipoSeleccionado.problemaReportado}"</em>
                            </div>
                        </div>

                        <form onSubmit={guardarDiagnostico}>
                            <div className="form-group">
                                <label className="form-label">Detalle de Intervención Técnica (Bitácora)</label>
                                <textarea required rows="5" className="form-input" value={equipoSeleccionado.descripcionReparacion} onChange={(e) => setEquipoSeleccionado({...equipoSeleccionado, descripcionReparacion: e.target.value})} />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '30px', marginBottom: '40px' }}>
                                <div>
                                    <label className="form-label">Valorizaciones (Subtotal USD)</label>
                                    <input type="number" step="0.01" className="form-input" value={equipoSeleccionado.costoAproximado} onChange={(e) => setEquipoSeleccionado({...equipoSeleccionado, costoAproximado: parseFloat(e.target.value)})} />
                                </div>
                                <div>
                                    <label className="form-label">Transición de Estado Operativo</label>
                                    <select className="form-input" value={equipoSeleccionado.estado} onChange={(e) => setEquipoSeleccionado({...equipoSeleccionado, estado: e.target.value})}>
                                        <option value="Pendiente">Pendiente de Revisión (Cola)</option>
                                        <option value="En Revisión">Intervención en Progreso (Mesa de trabajo)</option>
                                        <option value="Listo">LISTO (Transferir a Módulo de Facturación)</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', borderTop: '1px solid #e2e8f0', paddingTop: '20px', flexWrap: 'wrap' }}>
                                <button type="button" onClick={() => setEquipoSeleccionado(null)} className="btn btn-secondary">Descartar Cambios</button>
                                <button type="submit" className="btn btn-primary">Confirmar Datos en Sistema</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reparaciones;