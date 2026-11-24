/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Administración de personal con captura de errores de duplicidad.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const Empleados = () => {
    const [empleados, setEmpleados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [mostrarPassword, setMostrarPassword] = useState(false);

    const [nuevoEmpleado, setNuevoEmpleado] = useState({
        nombres: '', apellidos: '', cedula: '', telefono: '', correo: '',
        diasTrabajo: '', horasTrabajo: '', sucursal: 'Sucursal Principal',
        rol: 'TECNICO', username: '', password: ''
    });

    const cargarEmpleados = async () => {
        try {
            const res = await api.get('/usuarios');
            setEmpleados(res.data);
        } catch (error) {
            Swal.fire('Error', 'No se pudo obtener la nómina.', 'error');
        } finally {
            setCargando(false);
        }
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        try {
            await api.post('/usuarios', nuevoEmpleado);
            Swal.fire('Registro completado', 'Personal registrado correctamente', 'success');
            setMostrarFormulario(false);
            setMostrarPassword(false);
            cargarEmpleados();
            setNuevoEmpleado({
                nombres: '', apellidos: '', cedula: '', telefono: '', correo: '',
                diasTrabajo: '', horasTrabajo: '', sucursal: 'Sucursal Principal',
                rol: 'TECNICO', username: '', password: ''
            });
        } catch (error) {
            const errorData = error.response?.data?.error || 'No se pudo registrar';
            Swal.fire('Aviso', errorData, 'warning');
        }
    };

    const confirmarDespido = async (id, nombre) => {
        const res = await Swal.fire({
            title: `¿Baja de ${nombre}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#cbd5e1',
            confirmButtonText: 'Confirmar baja',
            cancelButtonText: 'Cancelar'
        });

        if (res.isConfirmed) {
            try {
                await api.put(`/usuarios/${id}/despedir`);
                Swal.fire('Éxito', 'Acceso revocado.', 'success');
                cargarEmpleados();
            } catch (error) {
                Swal.fire('Error', 'No se pudo procesar la baja.', 'error');
            }
        }
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setNuevoEmpleado({ ...nuevoEmpleado, [name]: value });
    };

    useEffect(() => { cargarEmpleados(); }, []);

    return (
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px', borderBottom: '1px solid #e2e8f0', paddingBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem' }}>Recursos Humanos SATEE</h2>
                        <p style={{ margin: '5px 0 0 0', color: '#64748b' }}>Administración de nómina y accesos del sistema.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <Link to="/dashboard" className="btn btn-secondary">Volver al Panel</Link>
                        <button onClick={() => setMostrarFormulario(!mostrarFormulario)} className={mostrarFormulario ? "btn btn-secondary" : "btn btn-primary"}>
                            {mostrarFormulario ? 'Cancelar Registro' : 'Contratar Personal'}
                        </button>
                    </div>
                </div>
            </div>

            {mostrarFormulario && (
                <div className="modern-card" style={{ marginBottom: '40px' }}>
                    <h3 style={{ marginTop: 0, marginBottom: '30px', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>Formulario de Contratación</h3>
                    <form onSubmit={manejarEnvio}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
                            <div className="form-group"><label className="form-label">Nombres</label><input required type="text" name="nombres" value={nuevoEmpleado.nombres} onChange={manejarCambio} className="form-input" /></div>
                            <div className="form-group"><label className="form-label">Apellidos</label><input required type="text" name="apellidos" value={nuevoEmpleado.apellidos} onChange={manejarCambio} className="form-input" /></div>
                            <div className="form-group"><label className="form-label">Documento (CI)</label><input required type="text" name="cedula" maxLength="10" value={nuevoEmpleado.cedula} onChange={manejarCambio} className="form-input" /></div>
                            <div className="form-group"><label className="form-label">Teléfono</label><input required type="text" name="telefono" maxLength="10" value={nuevoEmpleado.telefono} onChange={manejarCambio} className="form-input" /></div>
                            <div className="form-group"><label className="form-label">Correo Electrónico</label><input required type="email" name="correo" value={nuevoEmpleado.correo} onChange={manejarCambio} className="form-input" /></div>
                            <div className="form-group">
                                <label className="form-label">Centro Operativo</label>
                                <select name="sucursal" value={nuevoEmpleado.sucursal} onChange={manejarCambio} className="form-input">
                                    <option value="Sucursal Principal">Sede Principal</option>
                                    <option value="Sucursal Mercado">Sede Mercado</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Cargo asignado</label>
                                <select name="rol" value={nuevoEmpleado.rol} onChange={manejarCambio} className="form-input">
                                    <option value="TECNICO">Técnico de Soporte</option>
                                    <option value="PROPIETARIO">Propietario / Administrador</option>
                                </select>
                            </div>
                            <div className="form-group"><label className="form-label">Jornada</label><input required type="text" name="diasTrabajo" value={nuevoEmpleado.diasTrabajo} onChange={manejarCambio} className="form-input" placeholder="Lunes a Viernes" /></div>
                            <div className="form-group"><label className="form-label">Horario</label><input required type="text" name="horasTrabajo" value={nuevoEmpleado.horasTrabajo} onChange={manejarCambio} className="form-input" placeholder="08:00 - 17:00" /></div>
                            <div className="form-group"><label className="form-label">Usuario (Sistema)</label><input required type="text" name="username" value={nuevoEmpleado.username} onChange={manejarCambio} className="form-input" /></div>

                            <div className="form-group">
                                <label className="form-label">Contraseña Temporal</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        required
                                        type={mostrarPassword ? "text" : "password"}
                                        name="password"
                                        value={nuevoEmpleado.password}
                                        onChange={manejarCambio}
                                        className="form-input"
                                        style={{ paddingRight: '70px' }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setMostrarPassword(!mostrarPassword)}
                                        style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', color: '#64748b' }}
                                    >
                                        {mostrarPassword ? 'Ocultar' : 'Ver'}
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right', marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
                            <button type="submit" className="btn btn-success">Confirmar Registro</button>
                        </div>
                    </form>
                </div>
            )}

            {cargando ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', fontSize: '1.2rem' }}>Sincronizando registros...</div>
            ) : (
                <div className="table-container">
                    <table className="modern-table">
                        <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>USUARIO</th>
                            <th>ROL</th>
                            <th style={{ textAlign: 'center' }}>ESTADO</th>
                            <th style={{ textAlign: 'right' }}>ACCIONES</th>
                        </tr>
                        </thead>
                        <tbody>
                        {empleados.map((u) => (
                            <tr key={u.id} style={{ color: u.estado === 'INACTIVO' ? '#94a3b8' : '#0f172a' }}>
                                <td>
                                    <div style={{ fontWeight: '600', fontSize: '1.05rem' }}>{u.nombres} {u.apellidos}</div>
                                </td>
                                <td><span style={{ fontSize: '1rem', fontWeight: '500' }}>{u.username}</span></td>
                                <td><span style={{ fontSize: '0.95rem', color: '#2563eb', fontWeight: '600' }}>{u.rol}</span></td>
                                <td style={{ textAlign: 'center' }}>
                                        <span style={{ padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', background: u.estado === 'ACTIVO' ? '#dcfce7' : '#f1f5f9', color: u.estado === 'ACTIVO' ? '#166534' : '#64748b', display: 'inline-block' }}>
                                            {u.estado}
                                        </span>
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    {u.estado === 'ACTIVO' && u.rol !== 'PROPIETARIO' ? (
                                        <button onClick={() => confirmarDespido(u.id, `${u.nombres}`)} className="btn btn-danger-outline">Dar de baja</button>
                                    ) : (
                                        <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontStyle: 'italic', display: 'inline-block' }}>{u.rol === 'PROPIETARIO' ? 'Acceso Sistema' : 'Inhabilitado'}</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {empleados.length === 0 && (
                            <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Sin registros disponibles.</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Empleados;