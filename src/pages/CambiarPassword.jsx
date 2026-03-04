/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Seguridad de cuenta con validación estricta de credenciales.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const CambiarPassword = () => {
    const navigate = useNavigate();
    const usuario = localStorage.getItem('usuarioLogueado') || '';
    const [claves, setClaves] = useState({ passActual: '', passNueva: '', passConfirma: '' });

    const manejarEnvio = async (e) => {
        e.preventDefault();
        if (claves.passNueva !== claves.passConfirma) {
            Swal.fire('Error', 'Las nuevas contraseñas no coinciden.', 'warning');
            return;
        }

        try {
            // Petición PUT protegida al endpoint de seguridad
            await api.put(`/usuarios/${usuario}/password`, {
                passActual: claves.passActual,
                passNueva: claves.passNueva
            });
            Swal.fire('Éxito', 'Contraseña actualizada correctamente.', 'success').then(() => navigate('/dashboard'));
        } catch (error) {
            const msg = error.response?.data?.error || 'La contraseña actual es incorrecta.';
            Swal.fire('Acceso Denegado', msg, 'error');
        }
    };

    return (
        <div style={{ padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
            <div className="modern-card">
                <h2>Seguridad de Cuenta</h2>
                <form onSubmit={manejarEnvio}>
                    <input type="password" placeholder="Clave Actual" onChange={e => setClaves({...claves, passActual: e.target.value})} className="form-input" required />
                    <input type="password" placeholder="Nueva Clave" onChange={e => setClaves({...claves, passNueva: e.target.value})} className="form-input" required />
                    <input type="password" placeholder="Confirmar Nueva" onChange={e => setClaves({...claves, passConfirma: e.target.value})} className="form-input" required />
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>Actualizar</button>
                </form>
            </div>
        </div>
    );
};

export default CambiarPassword;