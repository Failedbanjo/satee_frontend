/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Módulo de Cobros sincronizado con JWT y validación fiscal. Diseño responsivo.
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
        const iva = subtotal * 0.15; // Cálculo de IVA 15%
        const total = subtotal + iva; // IVA 15% incluido

        Swal.fire({
            title: 'Detalle de Facturación',
            html: `
                <div style="text-align: left; margin-bottom: 15px; font-family: 'Inter', sans-serif;">
                    <p style="margin: 5px 0; color: #475569;"><strong>Cliente:</strong> <span style="color: #0f172a;">${equipo.nombresCliente} ${equipo.apellidosCliente}</span></p>
                    <p style="margin: 5px 0; color: #475569;"><strong>Dispositivo:</strong> <span style="color: #0f172a;">${equipo.tipoEquipo} ${equipo.marca}</span></p>
                    <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 15px 0;"/>
                    <div style="display: flex; justify-content: space-between; margin: 5px 0;">
                        <span style="color: #64748b;">Subtotal:</span>
                        <strong style="color: #0f172a;">$${parseFloat(subtotal).toFixed(2)}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin: 5px 0;">
                        <span style="color: #64748b;">IVA (15%):</span>
                        <strong style="color: #0f172a;">$${iva.toFixed(2)}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin: 15px 0 5px 0; padding-top: 10px; border-top: 2px dashed #e2e8f0;">
                        <span style="font-size: 1.2rem; font-weight: bold; color: #0f172a;">Total a Pagar:</span>
                        <strong style="font-size: 1.2rem; color: #2563eb;">$${total.toFixed(2)}</strong>
                    </div>
                    <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 15px 0;"/>
                    <label style="display:block; margin-bottom: 8px; font-weight: 600; color: #334155; font-size: 0.95rem;">Correo electrónico del cliente:</label>
                    <input type="email" id="correoCli" class="swal2-input" placeholder="correo@ejemplo.com" value="${equipo.correoCliente || ''}" style="width: 100%; margin: 0; box-sizing: border-box; font-size: 1rem;">
                </div>
            `,
            showCancelButton: true,
            showDenyButton: true,
            confirmButtonText: 'Imprimir Factura',
            denyButtonText: 'Enviar Correo',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#2563eb',
            denyButtonColor: '#059669',
            cancelButtonColor: '#cbd5e1',
            customClass: {
                popup: 'modern-card'
            }
        }).then(async (result) => {
            if (result.isConfirmed) {
                window.print();
            } else if (result.isDenied) {
                const correo = document.getElementById('correoCli').value;
                if (!correo) {
                    Swal.fire('Atención', 'Debe ingresar un correo válido para enviar el comprobante.', 'warning');
                    return;
                }

                try {
                    Swal.fire({ title: 'Procesando envío...', text: 'Por favor espere.', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                    await api.post(`/facturacion/${equipo.id}/enviar-correo?correo=${correo}`);
                    Swal.fire('Comprobante Enviado', `La factura ha sido enviada con éxito a ${correo}`, 'success');
                } catch (error) {
                    Swal.fire('Error de red', 'Fallo al procesar el envío del comprobante.', 'error');
                }
            }
        });
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px', borderBottom: '1px solid #e2e8f0', paddingBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <div>
                        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem' }}>Módulo de Cobros y Facturación</h2>
                        <p style={{ margin: '5px 0 0 0', color: '#64748b' }}>Gestión de equipos reparados listos para entrega al cliente.</p>
                    </div>
                    <Link to="/dashboard" className="btn btn-secondary">Volver al Panel</Link>
                </div>
            </div>

            {cargando ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#64748b', fontSize: '1.2rem' }}>Recuperando registros de facturación...</div>
            ) : (
                <div className="table-container">
                    <table className="modern-table">
                        <thead>
                        <tr>
                            <th>Nº ORDEN</th>
                            <th>CLIENTE</th>
                            <th style={{ textAlign: 'right' }}>TOTAL (Sin IVA)</th>
                            <th style={{ textAlign: 'center' }}>ACCIONES</th>
                        </tr>
                        </thead>
                        <tbody>
                        {equiposListos.map((eq) => (
                            <tr key={eq.id}>
                                <td style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>{String(eq.id).padStart(5, '0')}</td>
                                <td>
                                    <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{eq.nombresCliente}</div>
                                </td>
                                <td style={{ textAlign: 'right', fontWeight: '600', fontSize: '1.05rem', color: '#0f172a' }}>
                                    ${parseFloat(eq.costoAproximado || 0).toFixed(2)}
                                </td>
                                <td style={{ textAlign: 'center' }}>
                                    <button onClick={() => procesarFactura(eq)} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.95rem' }}>
                                        Procesar Cobro
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {equiposListos.length === 0 && (
                            <tr>
                                <td colSpan="4" style={{ padding: '50px', textAlign: 'center', color: '#64748b', fontSize: '1.1rem' }}>
                                    No hay equipos en estado "Listo" para facturar en este momento.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Facturacion;