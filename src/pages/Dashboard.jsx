/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Panel principal del sistema SATEE.
 * Enruta a los distintos módulos del ERP validando los permisos de acceso
 * según el rol del usuario autenticado (Gerencial vs Técnico).
 */

import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    // Recuperación de credenciales y roles desde el almacenamiento seguro
    const usuarioLogueado = sessionStorage.getItem('usuarioLogueado') || 'Usuario';
    const rolUsuario = sessionStorage.getItem('rolUsuario') || 'TECNICO';

    const manejarCierreSesion = () => {
        sessionStorage.clear();
        navigate('/login');
    };

    // Estilos corporativos en línea para mantener coherencia en las tarjetas
    const cardStyle = {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        padding: '25px',
        textAlign: 'center',
        textDecoration: 'none',
        color: '#0f172a',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        minHeight: '150px'
    };

    const titleStyle = {
        fontSize: '1.25rem',
        fontWeight: '700',
        marginBottom: '10px',
        color: '#1e293b'
    };

    const descStyle = {
        fontSize: '0.9rem',
        color: '#64748b',
        margin: '0'
    };

    return (
        <div style={{ padding: '30px', maxWidth: '1200px', margin: '0 auto', boxSizing: 'border-box', fontFamily: 'Inter, system-ui, sans-serif' }}>

            {/* Encabezado del Dashboard */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #f1f5f9', paddingBottom: '20px', marginBottom: '40px', flexWrap: 'wrap', gap: '20px' }}>
                <div>
                    <h1 style={{ margin: '0 0 5px 0', color: '#0f172a', fontSize: '2.2rem' }}>Portal Operativo SATEE</h1>
                    <p style={{ margin: 0, color: '#475569', fontSize: '1.05rem' }}>
                        Bienvenido al sistema, <strong>{usuarioLogueado}</strong> | Perfil: <span style={{ color: rolUsuario === 'PROPIETARIO' ? '#059669' : '#2563eb', fontWeight: 'bold' }}>{rolUsuario}</span>
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <Link to="/cambiar-password" className="btn btn-secondary" style={{ padding: '10px 20px' }}>Configuración de Seguridad</Link>
                    <button onClick={manejarCierreSesion} className="btn" style={{ background: '#dc2626', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cerrar Sesión</button>
                </div>
            </div>

            {/* Módulos de Operación Diaria (Visibles para todos) */}
            <h3 style={{ color: '#334155', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '20px' }}>Módulos Operativos</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px', marginBottom: '40px' }}>

                <Link to="/registro-equipo" style={cardStyle} className="hover-card">
                    <h2 style={titleStyle}>Apertura de Órdenes</h2>
                    <p style={descStyle}>Ingreso de equipos a taller e instalaciones externas.</p>
                </Link>

                <Link to={`/reparaciones?modo=${rolUsuario === 'PROPIETARIO' ? 'global' : 'personal'}`} style={cardStyle} className="hover-card">
                    <h2 style={titleStyle}>Panel de Reparaciones</h2>
                    <p style={descStyle}>Gestión de diagnósticos, mano de obra y materiales.</p>
                </Link>

                <Link to="/facturacion" style={cardStyle} className="hover-card">
                    <h2 style={titleStyle}>Módulo de Facturación</h2>
                    <p style={descStyle}>Procesamiento de cobros y emisión de comprobantes.</p>
                </Link>

            </div>

            {/* Módulos Administrativos (Visibles SOLO para Gerencia) */}
            {rolUsuario === 'PROPIETARIO' && (
                <>
                    <h3 style={{ color: '#334155', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '20px' }}>Módulos Gerenciales</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '25px' }}>

                        <Link to="/inventario" style={cardStyle} className="hover-card">
                            <h2 style={titleStyle}>Control de Inventario</h2>
                            <p style={descStyle}>Administración de catálogo, precios y existencias.</p>
                        </Link>

                        <Link to="/empleados" style={cardStyle} className="hover-card">
                            <h2 style={titleStyle}>Gestión de Personal</h2>
                            <p style={descStyle}>Administración de credenciales y roles del sistema.</p>
                        </Link>

                        {/* NUEVO MÓDULO DE AUDITORÍA */}
                        <Link to="/auditoria" style={{ ...cardStyle, border: '1px solid #059669', borderTop: '4px solid #059669' }} className="hover-card">
                            <h2 style={titleStyle}>Auditoría de Materiales</h2>
                            <p style={descStyle}>Registro general de salidas de bodega por órdenes de trabajo.</p>
                        </Link>

                    </div>
                </>
            )}

            {/* Estilo incrustado temporal para el efecto hover de las tarjetas */}
            <style dangerouslySetInnerHTML={{__html: `
                .hover-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05) !important;
                    border-color: #94a3b8 !important;
                }
            `}} />
        </div>
    );
};

export default Dashboard;