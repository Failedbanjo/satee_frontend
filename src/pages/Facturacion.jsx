/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Módulo de Facturación y Cobros. Diseño responsivo.
 * Incluye cálculo de IVA (15%), impresión y envío de comprobantes por correo.
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { API_URL } from '../services/api';

const Facturacion = () => {
    const [equiposListos, setEquiposListos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [busqueda, setBusqueda] = useState('');

    const usuarioLogueado = localStorage.getItem('usuarioLogueado') || '';
    const rolUsuario = localStorage.getItem('rolUsuario') || '';

    const cargarEquiposListos = async (termino = '') => {
        setCargando(true);
        try {
            // El administrador puede buscar en todo el sistema. Los técnicos solo ven sus asignaciones terminadas.
            let url = `${API_URL}/equipos?estado=Listo`;
            if (rolUsuario !== 'PROPIETARIO') {
                url += `&tecnico=${usuarioLogueado}`;
            }
            if (termino) {
                url += `&q=${encodeURIComponent(termino)}`;
            }

            const respuesta = await fetch(url);
            if (respuesta.ok) {
                const datos = await respuesta.json();
                setEquiposListos(datos);
            } else {
                Swal.fire('Aviso', 'No se pudieron cargar los equipos listos para cobro.', 'warning');
            }
        } catch (error) {
            Swal.fire('Error de conexión', 'No hay comunicación con el servidor central.', 'error');
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarEquiposListos();
    }, []);

    const manejarBusqueda = (e) => {
        e.preventDefault();
        cargarEquiposListos(busqueda);
    };

    const limpiarBusqueda = () => {
        setBusqueda('');
        cargarEquiposListos('');
    };

    const procesarFactura = (equipo) => {
        const subtotal = parseFloat(equipo.costoAproximado) || 0;
        const iva = subtotal * 0.15; // Cálculo de IVA 15%
        const total = subtotal + iva;

        Swal.fire({
            title: 'Detalle de Facturación',
            html: `
                <div style="text-align: left; margin-bottom: 15px; font-family: 'Inter', sans-serif;">
                    <p style="margin: 5px 0; color: #475569;"><strong>Cliente:</strong> <span style="color: #0f172a;">${equipo.nombresCliente} ${equipo.apellidosCliente}</span></p>
                    <p style="margin: 5px 0; color: #475569;"><strong>Dispositivo:</strong> <span style="color: #0f172a;">${equipo.tipoEquipo} ${equipo.marca} ${equipo.modelo}</span></p>
                    <p style="margin: 5px 0; color: #475569;"><strong>Intervención:</strong> <span style="color: #0f172a;">${equipo.descripcionReparacion || 'Servicio técnico general'}</span></p>
                    <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 15px 0;"/>
                    <div style="display: flex; justify-content: space-between; margin: 5px 0;">
                        <span style="color: #64748b;">Subtotal:</span>
                        <strong style="color: #0f172a;">$${subtotal.toFixed(2)}</strong>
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
                    <input type="email" id="correoCliente" class="swal2-input" placeholder="correo@ejemplo.com" value="${equipo.correoCliente || ''}" style="width: 100%; margin: 0; box-sizing: border-box; font-size: 1rem;">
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
                // Lógica de impresión
                window.print();
            } else if (result.isDenied) {
                const correo = document.getElementById('correoCliente').value;
                if (!correo) {
                    Swal.fire('Atención', 'Debe ingresar un correo válido para enviar el comprobante.', 'warning');
                    return;
                }

                try {
                    Swal.fire({ title: 'Procesando envío...', text: 'Por favor espere.', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
                    const res = await fetch(`${API_URL}/facturacion/${equipo.id}/enviar-correo`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ correo })
                    });

                    if (res.ok) {
                        Swal.fire('Comprobante Enviado', `La factura ha sido enviada con éxito a ${correo}`, 'success');
                    } else {
                        Swal.fire('Error', 'Fallo al procesar el envío del comprobante.', 'error');
                    }
                } catch (error) {
                    Swal.fire('Error de red', 'Problema de conexión con el servidor al intentar enviar el correo.', 'error');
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

            {/* Barra de búsqueda para administradores (o técnicos para localizar tickets) */}
            <div className="modern-card" style={{ marginBottom: '30px' }}>
                <form onSubmit={manejarBusqueda} style={{ display: 'flex', gap: '16px', maxWidth: '800px', flexWrap: 'wrap' }}>
                    <input
                        type="text"
                        placeholder="Buscar por cédula o apellido del cliente..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="form-input"
                        style={{ flexGrow: 1 }}
                    />
                    <button type="submit" className="btn" style={{ background: '#0f172a', color: 'white' }}>Buscar</button>
                    {busqueda && (
                        <button type="button" onClick={limpiarBusqueda} className="btn btn-secondary">Limpiar Filtro</button>
                    )}
                </form>
            </div>

            {cargando ? (
                <div style={{ textAlign: 'center', padding: '60px', color: '#64748b', fontSize: '1.2rem' }}>Recuperando registros de facturación...</div>
            ) : (
                <div className="table-container">
                    <table className="modern-table">
                        <thead>
                        <tr>
                            <th>Nº ORDEN</th>
                            <th>DATOS DEL CLIENTE</th>
                            <th>EQUIPO PROCESADO</th>
                            <th style={{ textAlign: 'right' }}>VALORIZACIÓN (Sin IVA)</th>
                            <th style={{ textAlign: 'center' }}>ACCIONES</th>
                        </tr>
                        </thead>
                        <tbody>
                        {equiposListos.map((eq) => (
                            <tr key={eq.id}>
                                <td style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>{String(eq.id).padStart(5, '0')}</td>
                                <td>
                                    <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{eq.nombresCliente} {eq.apellidosCliente}</div>
                                    <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '4px' }}>CI: {eq.cedulaCliente}</div>
                                </td>
                                <td>
                                    <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem' }}>{eq.tipoEquipo} {eq.marca}</div>
                                    <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '4px' }}>{eq.modelo}</div>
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
                                <td colSpan="5" style={{ padding: '50px', textAlign: 'center', color: '#64748b', fontSize: '1.1rem' }}>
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