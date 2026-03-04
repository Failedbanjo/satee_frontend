/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Módulo de Recuperación de Credenciales. Conecta con el servicio de correo del backend.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const RecuperarPassword = () => {
    const [correo, setCorreo] = useState('');
    const [cargando, setCargando] = useState(false);
    const navigate = useNavigate();

    const manejarRecuperacion = async (e) => {
        e.preventDefault();
        setCargando(true);
        try {
            const respuesta = await api.post('/usuarios/recuperar-password', { correo });
            Swal.fire({
                icon: 'success',
                title: 'Solicitud Procesada',
                text: respuesta.data.mensaje || 'Si el correo existe, recibirás una clave temporal.',
                confirmButtonColor: '#2563eb'
            }).then(() => {
                navigate('/login');
            });
        } catch (error) {
            const msg = error.response?.data?.error || 'No se pudo procesar la solicitud en este momento.';
            Swal.fire({
                icon: 'error',
                title: 'Error de Servicio',
                text: msg,
                confirmButtonColor: '#1e293b'
            });
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-layout">
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f8fafc', padding: '20px' }}>
                <div className="modern-card" style={{ width: '100%', maxWidth: '450px', padding: '40px', textAlign: 'center' }}>
                    <h2 style={{ color: '#0f172a', marginTop: 0 }}>Recuperar Acceso</h2>
                    <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '30px' }}>
                        Ingrese su correo electrónico registrado para recibir una nueva clave temporal.
                    </p>

                    <form onSubmit={manejarRecuperacion}>
                        <div className="form-group" style={{ textAlign: 'left' }}>
                            <label className="form-label">Correo Electrónico</label>
                            <input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="ejemplo@satee.com" className="form-input" style={{ marginBottom: '15px' }} />
                        </div>
                        <button type="submit" disabled={cargando} className="btn btn-primary" style={{ width: '100%', backgroundColor: cargando ? '#94a3b8' : '#2563eb', cursor: cargando ? 'not-allowed' : 'pointer' }}>
                            {cargando ? 'Enviando instrucciones...' : 'Enviar Clave Temporal'}
                        </button>
                    </form>

                    <div style={{ marginTop: '25px' }}>
                        <Link to="/login" style={{ color: '#475569', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 'bold' }}>← Volver al Inicio de Sesión</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RecuperarPassword;