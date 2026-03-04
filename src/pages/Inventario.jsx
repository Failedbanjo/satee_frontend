/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Control de Inventario blindado con JWT y validaciones de margen.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const Inventario = () => {
    const [repuestos, setRepuestos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [nuevoRepuesto, setNuevoRepuesto] = useState({
        nombreRepuesto: '', proveedor: '', precioProveedor: 0, precioPublico: 0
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
            setNuevoRepuesto({ nombreRepuesto: '', proveedor: '', precioProveedor: 0, precioPublico: 0 });
        } catch (error) {
            // Captura el mensaje del DAO (ej: "Precio público debe ser mayor al de costo")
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
            confirmButtonText: 'Eliminar'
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
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header y Botones se mantienen igual */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
                <h2 style={{ color: '#0f172a' }}>Maestro de Bodega SATEE</h2>
                <button onClick={() => setMostrarFormulario(!mostrarFormulario)} className="btn btn-primary">
                    {mostrarFormulario ? 'Cancelar' : 'Nuevo Repuesto'}
                </button>
            </div>

            {mostrarFormulario && (
                <div className="modern-card" style={{ marginBottom: '40px' }}>
                    <form onSubmit={manejarEnvio} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <input name="nombreRepuesto" placeholder="Nombre" onChange={manejarCambio} required className="form-input" />
                        <input name="proveedor" placeholder="Proveedor" onChange={manejarCambio} required className="form-input" />
                        <input type="number" name="precioProveedor" placeholder="Precio Costo" onChange={manejarCambio} required className="form-input" />
                        <input type="number" name="precioPublico" placeholder="Precio Venta" onChange={manejarCambio} required className="form-input" />
                        <button type="submit" className="btn btn-success" style={{ gridColumn: 'span 2' }}>Guardar</button>
                    </form>
                </div>
            )}

            {cargando ? <div>Cargando...</div> : (
                <table className="modern-table">
                    <thead>
                    <tr><th>COMPONENTE</th><th>PROVEEDOR</th><th>COSTO</th><th>VENTA</th><th>ACCIONES</th></tr>
                    </thead>
                    <tbody>
                    {repuestos.map(r => (
                        <tr key={r.id}>
                            <td>{r.nombreRepuesto}</td>
                            <td>{r.proveedor}</td>
                            <td>${r.precioProveedor}</td>
                            <td>${r.precioPublico}</td>
                            <td><button onClick={() => manejarEliminar(r.id)} className="btn btn-danger">Eliminar</button></td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default Inventario;