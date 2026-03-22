/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Control de Inventario blindado con JWT y gestión de existencias (Stock).
 * Diseño responsivo.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const Inventario = () => {
    const [repuestos, setRepuestos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    // Se agregó 'stock' al estado inicial
    const [nuevoRepuesto, setNuevoRepuesto] = useState({
        nombreRepuesto: '', proveedor: '', precioProveedor: 0, precioPublico: 0, stock: 0
    });

    const cargarInventario = async () => {
        setCargando(true);
        try {
            const respuesta = await api.get('/inventario');
            setRepuestos(respuesta.data);
        } catch (error) {
            Swal.fire('Error', 'No se logró sincronizar con la bodega.', 'error');
        } finally {
            setCargando(false);
        }
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        try {
            await api.post('/inventario', nuevoRepuesto);
            Swal.fire('Éxito', 'Componente registrado correctamente.', 'success');
            setMostrarFormulario(false);
            cargarInventario();
            setNuevoRepuesto({ nombreRepuesto: '', proveedor: '', precioProveedor: 0, precioPublico: 0, stock: 0 });
        } catch (error) {
            const msg = error.response?.data?.error || 'Error al guardar';
            Swal.fire('Validación', msg, 'warning');
        }
    };

    const manejarEliminar = async (id) => {
        const confirmar = await Swal.fire({
            title: '¿Retirar componente?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#cbd5e1',
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar'
        });

        if (confirmar.isConfirmed) {
            try {
                await api.delete(`/inventario/${id}`);
                Swal.fire('Eliminado', 'Registro borrado.', 'success');
                cargarInventario();
            } catch (error) {
                Swal.fire('Error', 'No se pudo eliminar el ítem.', 'error');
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
                        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem' }}>Maestro de Bodega SATEE</h2>
                        <p style={{ margin: '5px 0 0 0', color: '#64748b' }}>Gestión de componentes, existencias y valorización.</p>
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

                    <form onSubmit={manejarEnvio} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
                        <div className="form-group" style={{ gridColumn: '1 / -1' }}><label className="form-label">Denominación del Componente</label><input required type="text" name="nombreRepuesto" value={nuevoRepuesto.nombreRepuesto} onChange={manejarCambio} className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Proveedor</label><input required type="text" name="proveedor" value={nuevoRepuesto.proveedor} onChange={manejarCambio} className="form-input" /></div>

                        {/* Nuevo campo de Stock */}
                        <div className="form-group"><label className="form-label">Stock Inicial (Unidades)</label><input required type="number" name="stock" value={nuevoRepuesto.stock} onChange={manejarCambio} className="form-input" min="0" /></div>

                        <div className="form-group"><label className="form-label">Precio Costo (USD)</label><input required type="number" step="0.01" name="precioProveedor" value={nuevoRepuesto.precioProveedor} onChange={manejarCambio} className="form-input" min="0" /></div>
                        <div className="form-group"><label className="form-label">Precio Venta Público (USD)</label><input required type="number" step="0.01" name="precioPublico" value={nuevoRepuesto.precioPublico} onChange={manejarCambio} className="form-input" min="0" /></div>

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
                            <th>PROVEEDOR</th>
                            <th style={{ textAlign: 'center' }}>STOCK</th>
                            <th style={{ textAlign: 'right' }}>VENTA</th>
                            <th style={{ textAlign: 'center' }}>ACCIONES</th>
                        </tr>
                        </thead>
                        <tbody>
                        {repuestos.map((r) => (
                            <tr key={r.id}>
                                <td style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{r.nombreRepuesto}</td>
                                <td>{r.proveedor}</td>
                                <td style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.1rem', color: r.stock > 0 ? '#059669' : '#dc2626' }}>
                                    {r.stock} {r.stock === 0 && <span style={{fontSize: '0.8rem', display: 'block'}}>Agotado</span>}
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: '600', fontSize: '1.05rem', color: '#0f172a' }}>${parseFloat(r.precioPublico).toFixed(2)}</td>
                                <td style={{ textAlign: 'center' }}>
                                    <button onClick={() => manejarEliminar(r.id)} className="btn btn-danger-outline">Eliminar</button>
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