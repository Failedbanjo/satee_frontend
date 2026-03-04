/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Módulo de Recuperación de Credenciales.
 * Conecta con el servicio de correo del backend para enviar claves temporales.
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
            // Usamos el cliente 'api' para enviar el correo al backend
            // Nota: Este endpoint usualmente es público en el JwtFilter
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
            // Capturamos errores de red o del servidor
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
        <div className="login-layout" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f8fafc' }}>
            <div className="modern-card" style={{ width: '100%', maxWidth: '450px', padding: '40px' }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <h2 style={{ color: '#0f172a', fontSize: '1.8rem', fontWeight: '700', margin: '0 0 10px 0' }}>Recuperar Acceso</h2>
                    <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                        Ingrese su correo electrónico registrado para recibir una nueva clave temporal.
                    </p>
                </div>

                <form onSubmit={manejarRecuperacion}>
                    <div className="form-group" style={{ marginBottom: '25px' }}>
                        <label className="form-label">Correo Electrónico</label>
                        <input
                            type="email"
                            value={correo}
                            onChange={(e) => setCorreo(e.target.value)}
                            required
                            placeholder="ejemplo@satee.com"
                            className="form-input"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={cargando}
                        className="btn btn-primary"
                        style={{
                            width: '100%',
                            padding: '14px',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            backgroundColor: cargando ? '#94a3b8' : '#2563eb',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: cargando ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {cargando ? 'Enviando instrucciones...' : 'Enviar Clave Temporal'}
                    </button>

                    <div style={{ marginTop: '25px', textAlign: 'center' }}>
                        <Link to="/login" style={{ color: '#475569', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600' }}>
                            ← Volver al Inicio de Sesión
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RecuperarPassword;