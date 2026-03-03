/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Módulo de Seguridad Interno.
 * Incluye la función de mostrar/ocultar contraseñas al actualizarlas y diseño responsivo para móviles.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../services/api';

const CambiarPassword = () => {
    const navigate = useNavigate();
    const usuario = localStorage.getItem('usuarioLogueado') || '';

    const [claves, setClaves] = useState({
        passActual: '', passNueva: '', passConfirma: ''
    });

    const [verActual, setVerActual] = useState(false);
    const [verNueva, setVerNueva] = useState(false);
    const [verConfirma, setVerConfirma] = useState(false);

    const manejarCambio = (e) => {
        setClaves({ ...claves, [e.target.name]: e.target.value });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        if (claves.passNueva !== claves.passConfirma) {
            Swal.fire('Error de validación', 'Las nuevas contraseñas no coinciden. Verifique los datos ingresados.', 'warning');
            return;
        }

        try {
            const respuesta = await fetch(`${API_URL}/usuarios/${usuario}/password`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ passActual: claves.passActual, passNueva: claves.passNueva })
            });
            if (respuesta.ok) {
                Swal.fire({ title: 'Actualización Exitosa', text: 'Sus credenciales de acceso han sido modificadas correctamente.', icon: 'success', confirmButtonColor: '#2563eb' }).then(() => {
                    navigate('/dashboard');
                });
            } else {
                const errorData = await respuesta.json();
                Swal.fire('Acceso Denegado', errorData.error, 'error');
            }
        } catch (error) {
            Swal.fire('Error de conexión', 'No es posible comunicarse con el servidor central.', 'error');
        }
    };

    const btnOjoEstilo = { position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', color: '#64748b' };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px', boxSizing: 'border-box' }}>
            <div className="modern-card" style={{ width: '100%', maxWidth: '500px' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px' }}>
                    <h2 style={{ color: '#0f172a', margin: '0 0 10px 0', fontSize: '1.8rem' }}>Seguridad de Cuenta</h2>
                    <p style={{ color: '#64748b', margin: 0, fontSize: '1rem' }}>Usuario en sesión: <strong style={{ color: '#0f172a' }}>{usuario}</strong></p>
                </div>

                <form onSubmit={manejarEnvio}>
                    <div className="form-group">
                        <label className="form-label">Contraseña Actual</label>
                        <div style={{ position: 'relative' }}>
                            <input required type={verActual ? "text" : "password"} name="passActual" value={claves.passActual} onChange={manejarCambio} className="form-input" style={{ paddingRight: '70px' }} />
                            <button type="button" onClick={() => setVerActual(!verActual)} style={btnOjoEstilo}>{verActual ? 'Ocultar' : 'Ver'}</button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Nueva Contraseña</label>
                        <div style={{ position: 'relative' }}>
                            <input required type={verNueva ? "text" : "password"} name="passNueva" value={claves.passNueva} onChange={manejarCambio} className="form-input" style={{ paddingRight: '70px' }} />
                            <button type="button" onClick={() => setVerNueva(!verNueva)} style={btnOjoEstilo}>{verNueva ? 'Ocultar' : 'Ver'}</button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirmar Nueva Contraseña</label>
                        <div style={{ position: 'relative' }}>
                            <input required type={verConfirma ? "text" : "password"} name="passConfirma" value={claves.passConfirma} onChange={manejarCambio} className="form-input" style={{ paddingRight: '70px' }} />
                            <button type="button" onClick={() => setVerConfirma(!verConfirma)} style={btnOjoEstilo}>{verConfirma ? 'Ocultar' : 'Ver'}</button>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1.05rem', marginBottom: '24px' }}>Actualizar Credenciales</button>
                </form>

                <div style={{ textAlign: 'center' }}>
                    <Link to="/dashboard" style={{ color: '#475569', textDecoration: 'none', fontSize: '1rem', fontWeight: '500' }}>Descartar y Volver al Panel</Link>
                </div>
            </div>
        </div>
    );
};

export default CambiarPassword;