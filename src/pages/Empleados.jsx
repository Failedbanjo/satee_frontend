/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Módulo de Recursos Humanos.
 * Permite visualizar la contraseña al crear la cuenta de un nuevo empleado. Diseño responsivo.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../services/api';

const Empleados = () => {
    const [empleados, setEmpleados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [mostrarPassword, setMostrarPassword] = useState(false);

    const [nuevoEmpleado, setNuevoEmpleado] = useState({
        nombres: '', apellidos: '', cedula: '', telefono: '', correo: '',
        diasTrabajo: '', horasTrabajo: '', sucursal: 'Sucursal Principal',
        rol: 'SOPORTE', username: '', password: ''
    });

    const cargarEmpleados = async () => {
        setCargando(true);
        try {
            const respuesta = await fetch(`${API_URL}/usuarios`);
            if (respuesta.ok) {
                const datos = await respuesta.json();
                setEmpleados(datos);
            } else {
                Swal.fire('Error del sistema', 'No se pudo cargar la nómina', 'error');
            }
        } catch (error) {
            Swal.fire('Error de conexión', 'El servidor no responde.', 'error');
        } finally {
            setCargando(false);
        }
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        try {
            const respuesta = await fetch(`${API_URL}/usuarios`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nuevoEmpleado)
            });
            if (respuesta.ok) {
                Swal.fire('Registro completado', 'Personal registrado correctamente', 'success');
                setMostrarFormulario(false);
                setMostrarPassword(false);
                cargarEmpleados();
                setNuevoEmpleado({
                    nombres: '', apellidos: '', cedula: '', telefono: '', correo: '',
                    diasTrabajo: '', horasTrabajo: '', sucursal: 'Sucursal Principal',
                    rol: 'SOPORTE', username: '', password: ''
                });
            } else {
                const errorData = await respuesta.json();
                Swal.fire('Aviso', errorData.error || 'No se pudo registrar', 'warning');
            }
        } catch (error) {
            Swal.fire('Error de conexión', 'Fallo de comunicación con el servidor', 'error');
        }
    };

    const confirmarDespido = async (idEmpleado, nombreEmpleado) => {
        const confirmar = await Swal.fire({
            title: `¿Revocar acceso a ${nombreEmpleado}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#cbd5e1',
            confirmButtonText: 'Confirmar baja',
            cancelButtonText: 'Cancelar'
        });

        if (confirmar.isConfirmed) {
            try {
                const respuesta = await fetch(`${API_URL}/usuarios/${idEmpleado}/despedir`, { method: 'PUT' });
                if (respuesta.ok) {
                    Swal.fire('Operación exitosa', 'El empleado ha sido dado de baja.', 'success');
                    cargarEmpleados();
                } else {
                    Swal.fire('Error', 'No se pudo completar la acción.', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Fallo de red.', 'error');
            }
        }
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setNuevoEmpleado({ ...nuevoEmpleado, [name]: value });
    };

    useEffect(() => {
        cargarEmpleados();
    }, []);

    return (
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px', borderBottom: '1px solid #e2e8f0', paddingBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem' }}>Gestión de Personal</h2>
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
                                    <option value="SOPORTE">Soporte Técnico</option>
                                    <option value="TICS">Especialista TI</option>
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
                            <th>EMPLEADO</th>
                            <th>UBICACIÓN / ROL</th>
                            <th>JORNADA</th>
                            <th>USUARIO</th>
                            <th style={{ textAlign: 'center' }}>ESTADO</th>
                            <th style={{ textAlign: 'right' }}>ACCIONES</th>
                        </tr>
                        </thead>
                        <tbody>
                        {empleados.map((u) => (
                            <tr key={u.id} style={{ color: u.estado === 'Inactivo' ? '#94a3b8' : '#0f172a' }}>
                                <td>
                                    <div style={{ fontWeight: '600', fontSize: '1.05rem' }}>{u.nombres} {u.apellidos}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>Telf: {u.telefono} | ID: {u.cedula}</div>
                                </td>
                                <td>
                                    <div style={{ fontSize: '0.95rem', color: '#2563eb', fontWeight: '600' }}>{u.sucursal}</div>
                                    <div style={{ fontSize: '0.9rem', marginTop: '4px' }}>{u.rol}</div>
                                </td>
                                <td style={{ fontSize: '0.95rem', color: '#475569' }}>
                                    <div>{u.diasTrabajo}</div>
                                    <div style={{ marginTop: '4px' }}>{u.horasTrabajo}</div>
                                </td>
                                <td style={{ fontSize: '1rem', fontWeight: '500' }}>{u.username}</td>
                                <td style={{ textAlign: 'center' }}>
                                        <span style={{ padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', background: u.estado === 'Activo' ? '#dcfce7' : '#f1f5f9', color: u.estado === 'Activo' ? '#166534' : '#64748b', display: 'inline-block' }}>
                                            {u.estado.toUpperCase()}
                                        </span>
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    {u.estado === 'Activo' && u.rol !== 'PROPIETARIO' ? (
                                        <button onClick={() => confirmarDespido(u.id, `${u.nombres} ${u.apellidos}`)} className="btn btn-danger-outline">Dar de baja</button>
                                    ) : (
                                        <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontStyle: 'italic', display: 'inline-block' }}>{u.rol === 'PROPIETARIO' ? 'Acceso Sistema' : 'Inhabilitado'}</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {empleados.length === 0 && (
                            <tr><td colSpan="6" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Sin registros disponibles.</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Empleados;