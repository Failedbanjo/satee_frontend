/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Registro de Equipos con validación de cédula ecuatoriana.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const RegistroEquipo = () => {
    const navigate = useNavigate();
    const [equipo, setEquipo] = useState({
        nombresCliente: '', apellidosCliente: '', cedulaCliente: '', telefonoCliente: '',
        tipoEquipo: '', marca: '', modelo: '', serie: '', problemaReportado: '',
        tecnicoAsignado: localStorage.getItem('usuarioLogueado') || ''
    });

    const manejarEnvio = async (e) => {
        e.preventDefault();
        try {
            await api.post('/equipos', equipo);
            Swal.fire('Éxito', 'Orden de trabajo generada correctamente.', 'success');
            navigate('/reparaciones?modo=personal');
        } catch (error) {
            // Aquí capturamos el error de ValidadorCedula o Serie Duplicada del DAO
            const errorMsg = error.response?.data?.error || 'Error al procesar ingreso.';
            Swal.fire('Error de Validación', errorMsg, 'error');
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
            <div className="modern-card">
                <h2>Registro de Orden Técnica</h2>
                <form onSubmit={manejarEnvio}>
                    {/* Campos de Cliente */}
                    <input name="nombresCliente" placeholder="Nombres" onChange={e => setEquipo({...equipo, nombresCliente: e.target.value})} required className="form-input" />
                    <input name="cedulaCliente" placeholder="Cédula (10 dígitos)" onChange={e => setEquipo({...equipo, cedulaCliente: e.target.value})} maxLength="10" required className="form-input" />

                    {/* Campos de Equipo */}
                    <input name="marca" placeholder="Marca" onChange={e => setEquipo({...equipo, marca: e.target.value})} required className="form-input" />
                    <input name="serie" placeholder="S/N (Único)" onChange={e => setEquipo({...equipo, serie: e.target.value})} required className="form-input" />

                    <textarea name="problemaReportado" placeholder="Falla detectada" onChange={e => setEquipo({...equipo, problemaReportado: e.target.value})} required className="form-input" />

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Ingresar Equipo</button>
                </form>
            </div>
        </div>
    );
};

export default RegistroEquipo;