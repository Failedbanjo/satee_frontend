/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Administración de personal con captura de errores de duplicidad.
 */

import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import api from '../services/api';

const Empleados = () => {
    const [empleados, setEmpleados] = useState([]);
    const [cargando, setCargando] = useState(true);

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

    const confirmarDespido = async (id, nombre) => {
        const res = await Swal.fire({ title: `¿Baja de ${nombre}?`, icon: 'warning', showCancelButton: true });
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

    useEffect(() => { cargarEmpleados(); }, []);

    return (
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
            <h2>Recursos Humanos SATEE</h2>
            {cargando ? <div>Sincronizando...</div> : (
                <table className="modern-table">
                    <thead>
                    <tr><th>NOMBRE</th><th>USUARIO</th><th>ROL</th><th>ESTADO</th><th>ACCIONES</th></tr>
                    </thead>
                    <tbody>
                    {empleados.map(u => (
                        <tr key={u.id}>
                            <td>{u.nombres} {u.apellidos}</td>
                            <td>{u.username}</td>
                            <td>{u.rol}</td>
                            <td>{u.estado}</td>
                            <td>
                                {u.estado === 'ACTIVO' && u.rol !== 'PROPIETARIO' && (
                                    <button onClick={() => confirmarDespido(u.id, u.nombres)} className="btn btn-danger">Dar de baja</button>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default Empleados;