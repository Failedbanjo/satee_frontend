/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 01/03/2026
 * descripción: Módulo de Recepción.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../services/api';

const RegistroEquipo = () => {
    const navigate = useNavigate();
    const usuarioLogueado = localStorage.getItem('usuarioLogueado') || 'Soporte';
    const [equipo, setEquipo] = useState({
        nombresCliente: '', apellidosCliente: '', cedulaCliente: '', telefonoCliente: '',
        tipoEquipo: '', marca: '', modelo: '', serie: '', problemaReportado: '',
        tecnicoAsignado: usuarioLogueado
    });

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setEquipo({ ...equipo, [name]: value });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        try {
            const respuesta = await fetch(`${API_URL}/equipos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(equipo)
            });
            if (respuesta.ok) {
                Swal.fire({
                    title: 'Registro Procesado',
                    text: 'La orden de trabajo ha sido generada exitosamente en el sistema.',
                    icon: 'success',
                    confirmButtonColor: '#2563eb',
                    confirmButtonText: 'Continuar a Panel'
                }).then(() => {
                    navigate('/reparaciones?modo=personal');
                });
            } else {
                Swal.fire('Error del sistema', 'Fallo al procesar el registro de ingreso.', 'error');
            }
        } catch (error) {
            Swal.fire('Error de conexión', 'Los servicios backend no están disponibles.', 'error');
        }
    };

    return (
        <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
            <div className="modern-card">
                <div style={{ marginBottom: '40px', textAlign: 'center' }}>
                    <h2 style={{ color: '#0f172a', margin: '0 0 10px 0', fontSize: '2rem' }}>Apertura de Orden de Trabajo</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '1.1rem' }}>Fase inicial: Recepción de dispositivo e identificación del cliente</p>
                </div>

                <form onSubmit={manejarEnvio}>
                    <h4 style={{ color: '#0f172a', margin: '0 0 24px 0', fontSize: '1.3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>1. Información del Cliente</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                        <div className="form-group"><label className="form-label">Nombres Completos</label><input type="text" name="nombresCliente" onChange={manejarCambio} required className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Apellidos Completos</label><input type="text" name="apellidosCliente" onChange={manejarCambio} required className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Documento (CI/RUC)</label><input type="text" name="cedulaCliente" onChange={manejarCambio} required maxLength="10" className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Teléfono de Contacto</label><input type="text" name="telefonoCliente" onChange={manejarCambio} required className="form-input" /></div>
                    </div>

                    <h4 style={{ color: '#0f172a', margin: '30px 0 24px 0', fontSize: '1.3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>2. Especificaciones del Hardware</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                        <div className="form-group"><label className="form-label">Categoría (Ej. Laptop, PC, Servidor)</label><input type="text" name="tipoEquipo" onChange={manejarCambio} required className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Fabricante / Marca</label><input type="text" name="marca" onChange={manejarCambio} required className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Modelo Específico</label><input type="text" name="modelo" onChange={manejarCambio} required className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Número de Serie (SN) / Service Tag</label><input type="text" name="serie" onChange={manejarCambio} className="form-input" /></div>
                    </div>

                    <h4 style={{ color: '#0f172a', margin: '30px 0 24px 0', fontSize: '1.3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>3. Diagnóstico Inicial</h4>
                    <div className="form-group">
                        <label className="form-label">Anomalía Detectada / Razón de Ingreso (Detalle proporcionado por el cliente)</label>
                        <textarea name="problemaReportado" rows="4" onChange={manejarCambio} required className="form-input"></textarea>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1.05rem', marginTop: '20px' }}>Generar Orden e Ingresar al Sistema</button>
                    <Link to="/dashboard" style={{ display: 'block', textAlign: 'center', marginTop: '24px', color: '#64748b', textDecoration: 'none', fontWeight: '500' }}>Descartar y Volver</Link>
                </form>
            </div>
        </div>
    );
};

export default RegistroEquipo;