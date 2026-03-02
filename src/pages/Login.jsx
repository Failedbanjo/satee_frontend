/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 02/03/2026
 * descripción: Acceso de Autenticación.
 */

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../services/api';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [cargando, setCargando] = useState(false);
    const navigate = useNavigate();

    const manejarLogin = async (e) => {
        e.preventDefault();
        setCargando(true);
        try {
            const respuesta = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            if (respuesta.ok) {
                const datos = await respuesta.json();
                localStorage.setItem('usuarioLogueado', datos.username);
                localStorage.setItem('rolUsuario', datos.rol);
                navigate('/dashboard');
            } else {
                Swal.fire({ icon: 'error', title: 'Autenticación fallida', text: 'Las credenciales ingresadas no son válidas.', confirmButtonColor: '#1e293b' });
            }
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Fallo de conectividad', text: 'Imposible conectar con el servidor. Verifique la red.', confirmButtonColor: '#1e293b' });
        } finally {
            setCargando(false);
        }
    };

    const togglePassword = () => setMostrarPassword(!mostrarPassword);

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100%' }}>
            <div style={{ flex: 1, backgroundColor: '#0f172a', color: 'white', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
                <h1 style={{ fontSize: '3.5rem', margin: '0 0 20px 0', letterSpacing: '2px', fontWeight: '700' }}>SATEE ERP</h1>
                <p style={{ fontSize: '1.2rem', color: '#94a3b8', textAlign: 'center', maxWidth: '450px', lineHeight: '1.6' }}>
                    Sistema Integrado de Administración Técnica y Operativa.
                </p>
            </div>

            <div style={{ flex: 1, backgroundColor: '#ffffff', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '40px' }}>
                <div style={{ width: '100%', maxWidth: '420px' }}>
                    <h2 style={{ color: '#0f172a', marginBottom: '10px', fontSize: '2rem', fontWeight: '700' }}>Iniciar Sesión</h2>
                    <p style={{ color: '#64748b', marginBottom: '40px', fontSize: '1.05rem' }}>Ingrese sus credenciales de acceso institucional.</p>

                    <form onSubmit={manejarLogin}>
                        <div className="form-group">
                            <label className="form-label">Nombre de Usuario</label>
                            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className="form-input" />
                        </div>
                        <div className="form-group" style={{ marginBottom: '40px' }}>
                            <label className="form-label">Contraseña</label>
                            <div style={{ position: 'relative' }}>
                                <input
                                    type={mostrarPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="form-input"
                                    style={{ paddingRight: '70px' }}
                                />
                                <button
                                    type="button"
                                    onClick={togglePassword}
                                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', color: '#64748b' }}
                                >
                                    {mostrarPassword ? 'Ocultar' : 'Ver'}
                                </button>
                            </div>
                        </div>

                        <button type="submit" disabled={cargando} className="btn btn-primary" style={{ width: '100%', padding: '16px', fontSize: '1.1rem', backgroundColor: cargando ? '#94a3b8' : '#2563eb', cursor: cargando ? 'not-allowed' : 'pointer' }}>
                            {cargando ? 'Verificando datos...' : 'Acceder al Sistema'}
                        </button>

                        <div style={{ marginTop: '20px', textAlign: 'center' }}>
                            <Link to="/recuperar" style={{ color: '#0ea5e9', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 'bold' }}>
                                ¿Olvidaste tu contraseña?
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;