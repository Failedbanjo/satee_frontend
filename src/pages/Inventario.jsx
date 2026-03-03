/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Control de Inventario. Diseño responsivo.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../services/api';

const Inventario = () => {
    const [repuestos, setRepuestos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [nuevoRepuesto, setNuevoRepuesto] = useState({
        nombre: '', descripcion: '', stock: 0, precio: 0.0
    });

    const cargarInventario = async () => {
        setCargando(true);
        try {
            const respuesta = await fetch(`${API_URL}/inventario`);
            if (respuesta.ok) {
                const datos = await respuesta.json();
                setRepuestos(datos);
            } else {
                Swal.fire('Aviso', 'No se logró cargar los datos de bodega.', 'warning');
            }
        } catch (error) {
            Swal.fire('Error de sistema', 'Pérdida de conexión con la base de datos.', 'error');
        } finally {
            setCargando(false);
        }
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        try {
            const respuesta = await fetch(`${API_URL}/inventario`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nuevoRepuesto)
            });
            if (respuesta.ok) {
                Swal.fire('Proceso exitoso', 'El componente fue agregado a la base de datos.', 'success');
                setMostrarFormulario(false);
                cargarInventario();
                setNuevoRepuesto({ nombre: '', descripcion: '', stock: 0, precio: 0.0 });
            } else {
                const errorData = await respuesta.json();
                Swal.fire('Error', errorData.error || 'Operación denegada', 'error');
            }
        } catch (error) {
            Swal.fire('Error de conexión', 'No se pudo contactar al servidor.', 'error');
        }
    };

    const manejarEliminar = async (id) => {
        const confirmar = await Swal.fire({
            title: '¿Retirar componente del inventario?',
            text: "El registro será eliminado permanentemente del maestro de artículos.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#cbd5e1',
            confirmButtonText: 'Confirmar retiro',
            cancelButtonText: 'Cancelar'
        });

        if (confirmar.isConfirmed) {
            try {
                const respuesta = await fetch(`${API_URL}/inventario/${id}`, { method: 'DELETE' });
                if (respuesta.ok) {
                    Swal.fire('Retiro exitoso', 'El registro ha sido eliminado exitosamente.', 'success');
                    cargarInventario();
                } else {
                    Swal.fire('Error', 'Fallo al procesar la baja del ítem.', 'error');
                }
            } catch (error) {
                Swal.fire('Error', 'Fallo de red.', 'error');
            }
        }
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setNuevoRepuesto({ ...nuevoRepuesto, [name]: value });
    };

    useEffect(() => {
        cargarInventario();
    }, []);

    return (
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px', borderBottom: '1px solid #e2e8f0', paddingBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem' }}>Control Maestro de Bodega</h2>
                        <p style={{ margin: '5px 0 0 0', color: '#64748b' }}>Gestión de componentes y valorización de inventario.</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <Link to="/dashboard" className="btn btn-secondary">Volver</Link>
                        <button onClick={() => setMostrarFormulario(!mostrarFormulario)} className={mostrarFormulario ? "btn btn-secondary" : "btn btn-primary"}>
                            {mostrarFormulario ? 'Cancelar Operación' : 'Registrar Nuevo Componente'}
                        </button>
                    </div>
                </div>
            </div>

            {mostrarFormulario && (
                <div className="modern-card" style={{ marginBottom: '40px' }}>
                    <h3 style={{ marginTop: 0, marginBottom: '30px', color: '#0f172a', fontSize: '1.3rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>Ficha Técnica de Producto</h3>

                    <form onSubmit={manejarEnvio} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                        <div className="form-group"><label className="form-label">Denominación del Componente</label><input required type="text" name="nombre" value={nuevoRepuesto.nombre} onChange={manejarCambio} className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Especificaciones Técnicas</label><input required type="text" name="descripcion" value={nuevoRepuesto.descripcion} onChange={manejarCambio} className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Stock Físico (Unidades)</label><input required type="number" name="stock" value={nuevoRepuesto.stock} onChange={manejarCambio} className="form-input" min="0" /></div>
                        <div className="form-group"><label className="form-label">Costo Unitario Referencial (USD)</label><input required type="number" step="0.01" name="precio" value={nuevoRepuesto.precio} onChange={manejarCambio} className="form-input" min="0" /></div>

                        <div style={{ gridColumn: '1 / -1', textAlign: 'right', marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
                            <button type="submit" className="btn btn-success">Confirmar Ingreso a Bodega</button>
                        </div>
                    </form>
                </div>
            )}

            {cargando ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', fontSize: '1.2rem' }}>Consultando base de datos...</div>
            ) : (
                <div className="table-container">
                    <table className="modern-table">
                        <thead>
                        <tr>
                            <th>COMPONENTE</th>
                            <th>DETALLES TÉCNICOS</th>
                            <th style={{ textAlign: 'center' }}>EXISTENCIAS</th>
                            <th style={{ textAlign: 'right' }}>VALOR UNITARIO</th>
                            <th style={{ textAlign: 'center' }}>GESTIÓN</th>
                        </tr>
                        </thead>
                        <tbody>
                        {repuestos.map((item) => (
                            <tr key={item.id}>
                                <td style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{item.nombre}</td>
                                <td>{item.descripcion}</td>
                                <td style={{ textAlign: 'center' }}>
                                        <span style={{ padding: '6px 16px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '700', background: item.stock <= 5 ? '#fef3c7' : '#f1f5f9', color: item.stock <= 5 ? '#b45309' : '#475569', display: 'inline-block' }}>
                                            {item.stock} uds.
                                        </span>
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: '600', fontSize: '1.05rem', color: '#0f172a' }}>${parseFloat(item.precio).toFixed(2)}</td>
                                <td style={{ textAlign: 'center' }}>
                                    <button onClick={() => manejarEliminar(item.id)} className="btn btn-danger-outline">Retirar</button>
                                </td>
                            </tr>
                        ))}
                        {repuestos.length === 0 && (
                            <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '1.1rem' }}>Bodega sin existencias registradas.</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Inventario;