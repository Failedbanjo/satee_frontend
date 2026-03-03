/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Interfaz de usuario para solicitar la recuperación de contraseña. Diseño responsivo.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../services/api';

const RecuperarPassword = () => {
    const [correo, setCorreo] = useState('');
    const [cargando, setCargando] = useState(false);

    const manejarEnvio = async (e) => {
        e.preventDefault();
        setCargando(true);
        try {
            const respuesta = await fetch(`${API_URL}/usuarios/recuperar-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ correo: correo })
            });
            const datos = await respuesta.json();

            if (respuesta.ok) {
                Swal.fire('Información', datos.mensaje, 'success');
                setCorreo('');
            } else {
                Swal.fire('Error', datos.error, 'error');
            }
        } catch (error) {
            Swal.fire('Error', 'No hay conexión con el servidor', 'error');
        } finally {
            setCargando(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px', boxSizing: 'border-box' }}>
            <div className="modern-card" style={{ width: '100%', maxWidth: '400px', textAlign: 'center' }}>
                <h2 style={{ color: '#0f172a', marginTop: 0 }}>Recuperar Acceso</h2>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
                    Ingresa el correo registrado de tu cuenta y te enviaremos una clave temporal.
                </p>

                <form onSubmit={manejarEnvio}>
                    <input type="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="tu-correo@gmail.com" className="form-input" style={{ marginBottom: '15px' }} />
                    <button type="submit" disabled={cargando} className="btn btn-primary" style={{ width: '100%', backgroundColor: cargando ? '#94a3b8' : '#0ea5e9', cursor: cargando ? 'not-allowed' : 'pointer' }}>
                        {cargando ? 'Enviando...' : 'Enviar Clave Temporal'}
                    </button>
                </form>

                <div style={{ marginTop: '20px' }}>
                    <Link to="/login" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 'bold' }}>← Volver al Login</Link>
                </div>
            </div>
        </div>
    );
};

export default RecuperarPassword;