/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Registro de Equipos con Fast-Track estricto para instalaciones de cercas.
 * Estilo corporativo formal, sin caracteres especiales.
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import api from '../services/api';

const RegistroEquipo = () => {
    const navigate = useNavigate();
    const [modo, setModo] = useState('reparacion');
    const [inventario, setInventario] = useState([]);

    const [equipo, setEquipo] = useState({
        nombresCliente: '', apellidosCliente: '', cedulaCliente: '', telefonoCliente: '', correoCliente: '',
        tipoEquipo: '', marca: '', modelo: '', serie: '', problemaReportado: '',
        tecnicoAsignado: sessionStorage.getItem('usuarioLogueado') || ''
    });

    const [datosInstalacion, setDatosInstalacion] = useState({
        idRepuesto: '', cantidad: 1, manoObra: ''
    });

    useEffect(() => {
        if (modo === 'instalacion' && inventario.length === 0) {
            cargarInventario();
        }
    }, [modo]);

    const cargarInventario = async () => {
        try {
            const res = await api.get('/inventario');
            setInventario(res.data.filter(item => item.stock > 0));
        } catch (error) {
            console.error('Error al cargar inventario', error);
        }
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setEquipo({ ...equipo, [name]: value });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();

        if (modo === 'reparacion') {
            try {
                await api.post('/equipos', equipo);
                Swal.fire({
                    title: 'Registro Procesado',
                    text: 'La orden de trabajo ha sido generada exitosamente.',
                    icon: 'success',
                    confirmButtonColor: '#2563eb',
                    confirmButtonText: 'Continuar a Panel'
                }).then(() => navigate('/reparaciones?modo=personal'));
            } catch (error) {
                const errorMsg = error.response?.data?.error || 'Error al procesar ingreso.';
                Swal.fire('Error de Validación', errorMsg, 'error');
            }
        } else {
            // VALIDACIÓN ESTRICTA: Evita que instalen sin descontar
            if (!datosInstalacion.idRepuesto) {
                Swal.fire('Atención', 'Debe seleccionar un material del inventario para registrar la instalación.', 'warning');
                return;
            }

            const payload = {
                equipo: {
                    ...equipo,
                    tipoEquipo: 'Cerco Eléctrico',
                    marca: 'Instalación Externa',
                    modelo: 'N/A',
                    serie: 'N/A',
                    problemaReportado: 'Requerimiento de instalación en domicilio.',
                    descripcionReparacion: 'Servicio de instalación de cerco eléctrico finalizado.',
                    costoAproximado: parseFloat(datosInstalacion.manoObra) || 0
                },
                idRepuesto: parseInt(datosInstalacion.idRepuesto),
                cantidad: parseInt(datosInstalacion.cantidad) || 1
            };

            try {
                await api.post('/equipos/instalacion', payload);
                Swal.fire({
                    title: 'Instalación Procesada',
                    text: 'Se descontó el inventario y se generó la orden de facturación.',
                    icon: 'success',
                    confirmButtonColor: '#059669',
                    confirmButtonText: 'Ir a Facturación'
                }).then(() => navigate('/facturacion'));
            } catch (error) {
                const errorMsg = error.response?.data?.error || 'Error al registrar instalación.';
                Swal.fire('Error del Sistema', errorMsg, 'error');
            }
        }
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto', boxSizing: 'border-box' }}>
            <div className="modern-card">
                <div style={{ marginBottom: '30px', textAlign: 'center' }}>
                    <h2 style={{ color: '#0f172a', margin: '0 0 10px 0', fontSize: '2rem' }}>Apertura de Orden</h2>
                </div>

                <div style={{ display: 'flex', gap: '15px', marginBottom: '40px', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => setModo('reparacion')} style={{ flex: 1, minWidth: '250px', padding: '15px', border: '2px solid #2563eb', background: modo === 'reparacion' ? '#2563eb' : 'transparent', color: modo === 'reparacion' ? 'white' : '#2563eb', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer', transition: 'all 0.2s' }}>
                        Ingreso a Taller (Reparación)
                    </button>
                    <button type="button" onClick={() => setModo('instalacion')} style={{ flex: 1, minWidth: '250px', padding: '15px', border: '2px solid #059669', background: modo === 'instalacion' ? '#059669' : 'transparent', color: modo === 'instalacion' ? 'white' : '#059669', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer', transition: 'all 0.2s' }}>
                        Instalación Externa (Cercas)
                    </button>
                </div>

                <form onSubmit={manejarEnvio}>
                    <h4 style={{ color: '#0f172a', margin: '0 0 24px 0', fontSize: '1.3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>1. Información del Cliente</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                        <div className="form-group"><label className="form-label">Nombres Completos</label><input type="text" name="nombresCliente" value={equipo.nombresCliente} onChange={manejarCambio} required className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Apellidos Completos</label><input type="text" name="apellidosCliente" value={equipo.apellidosCliente} onChange={manejarCambio} required className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Documento (CI/RUC)</label><input type="text" name="cedulaCliente" value={equipo.cedulaCliente} onChange={manejarCambio} required maxLength="10" className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Teléfono de Contacto</label><input type="text" name="telefonoCliente" value={equipo.telefonoCliente} onChange={manejarCambio} required className="form-input" /></div>
                        <div className="form-group"><label className="form-label">Correo (Opcional)</label><input type="email" name="correoCliente" value={equipo.correoCliente} onChange={manejarCambio} className="form-input" placeholder="cliente@correo.com" /></div>
                    </div>

                    {modo === 'reparacion' && (
                        <>
                            <h4 style={{ color: '#0f172a', margin: '30px 0 24px 0', fontSize: '1.3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>2. Especificaciones del Equipo</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                                <div className="form-group"><label className="form-label">Categoría</label><input type="text" name="tipoEquipo" value={equipo.tipoEquipo} onChange={manejarCambio} required className="form-input" /></div>
                                <div className="form-group"><label className="form-label">Fabricante / Marca</label><input type="text" name="marca" value={equipo.marca} onChange={manejarCambio} required className="form-input" /></div>
                                <div className="form-group"><label className="form-label">Modelo</label><input type="text" name="modelo" value={equipo.modelo} onChange={manejarCambio} required className="form-input" /></div>
                                <div className="form-group"><label className="form-label">Número de Serie (Opcional)</label><input type="text" name="serie" value={equipo.serie} onChange={manejarCambio} className="form-input" placeholder="No requerido" /></div>
                            </div>

                            <h4 style={{ color: '#0f172a', margin: '30px 0 24px 0', fontSize: '1.3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>3. Diagnóstico Inicial</h4>
                            <div className="form-group">
                                <label className="form-label">Falla detectada por el cliente</label>
                                <textarea name="problemaReportado" value={equipo.problemaReportado} rows="4" onChange={manejarCambio} required className="form-input"></textarea>
                            </div>
                        </>
                    )}

                    {modo === 'instalacion' && (
                        <>
                            <h4 style={{ color: '#0f172a', margin: '30px 0 24px 0', fontSize: '1.3rem', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>2. Materiales y Costos de Instalación</h4>

                            {inventario.length === 0 ? (
                                <div style={{ background: '#fef2f2', border: '1px solid #ef4444', color: '#b91c1c', padding: '15px', borderRadius: '8px', marginBottom: '20px', fontWeight: '500' }}>
                                    Atención: No hay mercadería disponible en el inventario. Debe registrar existencias en el módulo correspondiente antes de procesar una instalación externa.
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                                    <div className="form-group">
                                        <label className="form-label">Material / Kit a Instalar</label>
                                        <select className="form-input" required value={datosInstalacion.idRepuesto} onChange={(e) => setDatosInstalacion({...datosInstalacion, idRepuesto: e.target.value})}>
                                            <option value="">-- Seleccione el material a descontar --</option>
                                            {inventario.map(item => (
                                                <option key={item.id} value={item.id}>{item.nombreRepuesto} (Stock: {item.stock}) - ${parseFloat(item.precioPublico).toFixed(2)}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {datosInstalacion.idRepuesto && (
                                        <div className="form-group">
                                            <label className="form-label">Cantidad a descontar</label>
                                            <input type="number" min="1" required className="form-input" value={datosInstalacion.cantidad} onChange={(e) => setDatosInstalacion({...datosInstalacion, cantidad: e.target.value})} />
                                        </div>
                                    )}

                                    <div className="form-group">
                                        <label className="form-label">Costo de Mano de Obra (USD)</label>
                                        <input type="number" step="0.01" min="0" required className="form-input" value={datosInstalacion.manoObra} onChange={(e) => setDatosInstalacion({...datosInstalacion, manoObra: e.target.value})} placeholder="Ej: 50.00" />
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <button type="submit" disabled={modo === 'instalacion' && inventario.length === 0} className={modo === 'reparacion' ? "btn btn-primary" : "btn btn-success"} style={{ width: '100%', padding: '14px', fontSize: '1.05rem', marginTop: '20px', opacity: (modo === 'instalacion' && inventario.length === 0) ? 0.5 : 1 }}>
                        {modo === 'reparacion' ? 'Ingresar Equipo a Taller' : 'Registrar Instalación y Facturar'}
                    </button>
                    <Link to="/dashboard" style={{ display: 'block', textAlign: 'center', marginTop: '24px', color: '#64748b', textDecoration: 'none', fontWeight: '500' }}>Descartar y Volver</Link>
                </form>
            </div>
        </div>
    );
};

export default RegistroEquipo;