/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Módulo de Cobros sincronizado con JWT y validación fiscal.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const Facturacion = () => {
    const [equiposListos, setEquiposListos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const usuarioLogueado = localStorage.getItem('usuarioLogueado') || '';
    const rolUsuario = localStorage.getItem('rolUsuario') || '';

    const cargarEquiposListos = async () => {
        setCargando(true);
        try {
            const res = await api.get('/facturacion', {
                params: { usuario: usuarioLogueado, rol: rolUsuario }
            });
            setEquiposListos(res.data);
        } catch (error) {
            Swal.fire('Aviso', 'No se pudieron cargar los cobros pendientes.', 'warning');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => { cargarEquiposListos(); }, []);

    const procesarFactura = (equipo) => {
        const subtotal = equipo.costoAproximado || 0;
        const total = subtotal * 1.15; // IVA 15% incluido

        Swal.fire({
            title: 'Detalle de Factura',
            html: `<p>Total a cobrar (IVA Inc): <b>$${total.toFixed(2)}</b></p>
                   <input type="email" id="correoCli" class="swal2-input" placeholder="Correo del cliente" value="${equipo.correoCliente || ''}">`,
            showDenyButton: true,
            confirmButtonText: 'Imprimir',
            denyButtonText: 'Enviar por Correo'
        }).then(async (result) => {
            if (result.isDenied) {
                const correo = document.getElementById('correoCli').value;
                try {
                    await api.post(`/facturacion/${equipo.id}/enviar-correo?correo=${correo}`);
                    Swal.fire('Enviado', 'Comprobante enviado al cliente.', 'success');
                } catch (e) {
                    Swal.fire('Error', 'Fallo al enviar el correo.', 'error');
                }
            }
        });
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>Módulo de Cobros y Facturación</h2>
            {cargando ? <div>Cargando facturas...</div> : (
                <table className="modern-table">
                    {/* Estructura de tabla similar a Reparaciones */}
                    <thead><tr><th>ORDEN</th><th>CLIENTE</th><th>TOTAL (Sin IVA)</th><th>ACCIONES</th></tr></thead>
                    <tbody>
                    {equiposListos.map(eq => (
                        <tr key={eq.id}>
                            <td>{eq.id}</td>
                            <td>{eq.nombresCliente}</td>
                            <td>${eq.costoAproximado}</td>
                            <td><button onClick={() => procesarFactura(eq)} className="btn btn-primary">Facturar</button></td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default Facturacion;