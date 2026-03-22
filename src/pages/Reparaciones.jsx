/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Centro de Control Operativo blindado con JWT y conexión al Inventario.
 * Diseño responsivo.
 */

import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const Reparaciones = () => {
    const [equipos, setEquipos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
    const [busqueda, setBusqueda] = useState('');
    const [searchParams] = useSearchParams();

    const modo = searchParams.get('modo') || 'personal';
    const tecnico = sessionStorage.getItem('usuarioLogueado') || '';
    const rol = sessionStorage.getItem('rolUsuario') || '';

    const tituloVista = modo === 'global' ? 'Monitorización General (Admin)' : 'Gestión de Asignaciones Personales';

    const cargarReparaciones = async (termino = '') => {
        setCargando(true);
        try {
            const res = await api.get('/equipos', {
                params: { modo, tecnico, rol, q: termino }
            });
            setEquipos(res.data);
        } catch (error) {
            Swal.fire('Fallo del sistema', 'No se pudo sincronizar la lista técnica.', 'error');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => { cargarReparaciones(); }, [modo]);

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

        let idRepuesto = null;
        let cantidad = 0;

        // CORRECCIÓN: Ahora validamos contra 'REPARADO' (El estado real de la BD)
        if (equipoSeleccionado.estado === 'REPARADO') {
            try {
                const resInv = await api.get('/inventario');
                const repuestosDisponibles = resInv.data.filter(item => item.stock > 0);

                let opcionesHTML = `<select id="swal-repuesto" class="swal2-select" style="width: 100%; margin-bottom: 15px; font-size: 0.95rem;">
                                        <option value="">No se usaron repuestos físicos (Solo servicio)</option>`;

                repuestosDisponibles.forEach(item => {
                    opcionesHTML += `<option value="${item.id}">${item.nombreRepuesto} (Stock: ${item.stock}) - $${item.precioPublico}</option>`;
                });
                opcionesHTML += `</select>`;
                opcionesHTML += `<input id="swal-cantidad" type="number" min="1" value="1" class="swal2-input" placeholder="Cantidad de unidades usadas" style="width: 100%; box-sizing: border-box; font-size: 0.95rem;">`;

                const result = await Swal.fire({
                    title: 'Confirmar Materiales',
                    html: `
                        <p style="font-size: 0.95rem; color: #475569; margin-bottom: 15px; text-align: left;">
                            Si utilizó un repuesto, selecciónelo para descontarlo de la bodega de forma automática:
                        </p>
                        ${opcionesHTML}
                    `,
                    showCancelButton: true,
                    confirmButtonText: 'Finalizar Orden y Descontar',
                    cancelButtonText: 'Cancelar',
                    confirmButtonColor: '#059669',
                    customClass: { popup: 'modern-card' },
                    preConfirm: () => {
                        return {
                            repuesto: document.getElementById('swal-repuesto').value,
                            cant: document.getElementById('swal-cantidad').value
                        }
                    }
                });

                if (!result.isConfirmed) return;

                idRepuesto = result.value.repuesto ? parseInt(result.value.repuesto) : null;
                cantidad = result.value.cant ? parseInt(result.value.cant) : 0;

            } catch (error) {
                Swal.fire('Error', 'No se pudo cargar el inventario.', 'error');
                return;
            }
        }

        try {
            await api.put(`/equipos/${equipoSeleccionado.id}/diagnostico`, {
                equipo: equipoSeleccionado,
                idRepuesto: idRepuesto,
                cantidad: cantidad
            });

            Swal.fire({ title: 'Éxito', text: 'Expediente y bodega actualizados.', icon: 'success', timer: 2000, showConfirmButton: false });
            setEquipoSeleccionado(null);
            cargarReparaciones();
        } catch (error) {
            const msg = error.response?.data?.error || 'No se pudo registrar el diagnóstico.';
            Swal.fire('Error de validación', msg, 'error');
        }
    };

    const getBadgeStyle = (estado) => {
        const base = { padding: '6px 12px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '700', display: 'inline-block' };
        if (estado === 'REPARADO' || estado === 'ENTREGADO') return { ...base, background: '#dcfce7', color: '#166534' };
        if (estado === 'EN REPARACION') return { ...base, background: '#dbeafe', color: '#1e40af' };
        return { ...base, background: '#fef3c7', color: '#b45309' };
    };

    const traducirEstado = (estadoDB) => {
        if (estadoDB === 'INGRESADO') return 'Pendiente';
        if (estadoDB === 'EN REPARACION') return 'En Revisión';
        if (estadoDB === 'REPARADO') return 'Listo / Facturar';
        return estadoDB;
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
                    <input type="text" placeholder="Buscar cliente o cédula..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="form-input" style={{ flexGrow: 1 }} />
                    <button type="submit" className="btn" style={{ background: '#0f172a', color: 'white' }}>Buscar</button>
                    {busqueda && ( <button type="button" onClick={limpiarBusqueda} className="btn btn-secondary">Limpiar</button> )}
                </form>
            </div>

            {cargando ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#64748b', fontSize: '1.2rem' }}>Sincronizando expedientes...</div>
            ) : (
                <div className="table-container">
                    <table className="modern-table">
                        <thead>
                        <tr>
                            <th>ID CASO</th>
                            <th>CLIENTE</th>
                            <th>EQUIPO</th>
                            <th style={{ textAlign: 'center' }}>ESTADO</th>
                            <th style={{ textAlign: 'center' }}>GESTIÓN</th>
                        </tr>
                        </thead>
                        <tbody>
                        {equipos.map((eq) => (
                            <tr key={eq.id}>
                                <td style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>{String(eq.id).padStart(5, '0')}</td>
                                <td>
                                    <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{eq.nombresCliente} {eq.apellidosCliente}</div>
                                </td>
                                <td style={{ maxWidth: '400px' }}>
                                    <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{eq.tipoEquipo} {eq.marca}</div>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <span style={getBadgeStyle(eq.estado)}>{traducirEstado(eq.estado)}</span>
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    {eq.estado !== 'REPARADO' && eq.estado !== 'ENTREGADO' ? (
                                        <button onClick={() => setEquipoSeleccionado(eq)} className="btn" style={{ background: 'transparent', color: '#2563eb', border: '1px solid #bfdbfe' }}>Actualizar</button>
                                    ) : (
                                        <span style={{ color: '#059669', fontSize: '0.95rem', fontWeight: '600', display: 'inline-block' }}>Completado</span>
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

            {/* Modal para el diagnóstico */}
            {equipoSeleccionado && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
                    <div className="modern-card" style={{ width: '100%', maxWidth: '800px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '30px', color: '#0f172a', fontSize: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '15px' }}>Expediente Técnico del Caso #{String(equipoSeleccionado.id).padStart(5, '0')}</h3>

                        <div style={{ background: '#f8fafc', padding: '20px', borderLeft: '4px solid #0f172a', marginBottom: '30px', borderRadius: '4px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                            <div style={{ gridColumn: '1 / -1', marginBottom: '10px' }}>
                                <span style={{ color: '#64748b', display: 'block', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: 'bold' }}>Hardware:</span>
                                <strong style={{ color: '#0f172a', fontSize: '1.1rem' }}>{equipoSeleccionado.tipoEquipo} {equipoSeleccionado.marca} {equipoSeleccionado.modelo}</strong>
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
                                    <label className="form-label">Valorizaciones (Mano de Obra USD)</label>
                                    <input type="number" step="0.01" className="form-input" value={equipoSeleccionado.costoAproximado} onChange={(e) => setEquipoSeleccionado({...equipoSeleccionado, costoAproximado: parseFloat(e.target.value)})} />
                                </div>
                                <div>
                                    <label className="form-label">Transición de Estado Operativo</label>
                                    {/* CORRECCIÓN: Opciones mapeadas a los estados reales de la BD */}
                                    <select className="form-input" value={equipoSeleccionado.estado} onChange={(e) => setEquipoSeleccionado({...equipoSeleccionado, estado: e.target.value})}>
                                        <option value="INGRESADO">Pendiente de Revisión (Cola)</option>
                                        <option value="EN REPARACION">Intervención en Progreso (Mesa de trabajo)</option>
                                        <option value="REPARADO">LISTO (Transferir a Módulo de Facturación)</option>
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