/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Centro de Control Operativo blindado con JWT.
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
    const tecnico = localStorage.getItem('usuarioLogueado') || '';
    const rol = localStorage.getItem('rolUsuario') || '';
    const tituloVista = modo === 'global' ? 'Monitorización General (Admin)' : 'Gestión de Asignaciones Personales';

    const cargarReparaciones = async (termino = '') => {
        setCargando(true);
        try {
            // Usamos Axios para enviar los parámetros y el token automáticamente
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

    const guardarDiagnostico = async (e) => {
        e.preventDefault();
        try {
            // Petición PUT protegida para actualizar el estado del equipo
            await api.put(`/equipos/${equipoSeleccionado.id}/diagnostico`, equipoSeleccionado);
            Swal.fire({ title: 'Éxito', text: 'Expediente actualizado en el sistema.', icon: 'success', timer: 2000 });
            setEquipoSeleccionado(null);
            cargarReparaciones();
        } catch (error) {
            const msg = error.response?.data?.error || 'No se pudo registrar el diagnóstico.';
            Swal.fire('Error', msg, 'error');
        }
    };

    // Estilos de Badge y Renderizado permanecen igual...
    const getBadgeStyle = (estado) => {
        const base = { padding: '6px 12px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '700', display: 'inline-block' };
        if (estado === 'REPARADO' || estado === 'Listo') return { ...base, background: '#dcfce7', color: '#166534' };
        return { ...base, background: '#fef3c7', color: '#b45309' };
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1600px', margin: '0 auto' }}>
            {/* ... Resto del JSX igual al original, pero usando el estado 'equipos' actualizado ... */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                <h2>{tituloVista}</h2>
                <Link to="/dashboard" className="btn btn-secondary">Volver</Link>
            </div>

            {/* Formulario de búsqueda */}
            <form onSubmit={manejarBusqueda} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <input type="text" className="form-input" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar cliente o cédula..." />
                <button type="submit" className="btn btn-primary">Buscar</button>
            </form>

            {cargando ? <div>Sincronizando...</div> : (
                <div className="table-container">
                    <table className="modern-table">
                        <thead><tr><th>ID</th><th>CLIENTE</th><th>EQUIPO</th><th>ESTADO</th><th>GESTIÓN</th></tr></thead>
                        <tbody>
                        {equipos.map(eq => (
                            <tr key={eq.id}>
                                <td>{eq.id}</td>
                                <td>{eq.nombresCliente} {eq.apellidosCliente}</td>
                                <td>{eq.tipoEquipo} {eq.marca}</td>
                                <td><span style={getBadgeStyle(eq.estado)}>{eq.estado}</span></td>
                                <td>
                                    <button onClick={() => setEquipoSeleccionado(eq)} className="btn btn-primary">Actualizar</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
            {/* Modal de edición permanece igual, llamando a guardarDiagnostico */}
        </div>
    );
};

export default Reparaciones;