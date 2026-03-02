/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 02/03/2026
 * descripción: Dashboard Administrativo.
 */

import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();
    const usuario = localStorage.getItem('usuarioLogueado') || 'Usuario';
    const rol = localStorage.getItem('rolUsuario') || 'Sin Rol';

    const handleLogout = (e) => {
        e.preventDefault();
        localStorage.clear();
        navigate('/login');
    };

    const estilos = {
        layout: { display: 'flex', minHeight: '100vh', overflowX: 'hidden' },
        sidebar: { width: '280px', backgroundColor: '#0f172a', color: 'white', display: 'flex', flexDirection: 'column', flexShrink: 0 },
        sidebarHeader: { padding: '30px 20px', borderBottom: '1px solid #1e293b' },
        navItem: { display: 'block', padding: '16px 20px', color: '#cbd5e1', textDecoration: 'none', borderBottom: '1px solid #1e293b', transition: 'background 0.2s' },
        mainContent: { flexGrow: 1, padding: '40px 60px', overflowY: 'auto' },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' },
        grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }
    };

    return (
        <div style={estilos.layout}>
            {/* Sidebar Fija */}
            <div style={estilos.sidebar}>
                <div style={estilos.sidebarHeader}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', letterSpacing: '1px' }}>SATEE</h2>
                    <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#94a3b8' }}>
                        <div>Operador: <strong>{usuario}</strong></div>
                        <div>Nivel: {rol}</div>
                    </div>
                </div>

                <div style={{ flexGrow: 1, paddingTop: '20px' }}>
                    <div style={{ padding: '0 20px 10px 20px', fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Operaciones</div>
                    <Link to="/registro-equipo" style={estilos.navItem}>Registro de Ingreso</Link>
                    <Link to="/reparaciones?modo=personal" style={estilos.navItem}>Mis Asignaciones</Link>
                    <Link to="/facturacion" style={estilos.navItem}>Facturación</Link>

                    {rol === 'PROPIETARIO' && (
                        <>
                            <div style={{ padding: '30px 20px 10px 20px', fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Administración</div>
                            <Link to="/reparaciones?modo=global" style={estilos.navItem}>Supervisión Global</Link>
                            <Link to="/inventario" style={estilos.navItem}>Inventario</Link>
                            <Link to="/empleados" style={estilos.navItem}>Personal</Link>
                        </>
                    )}
                </div>

                <div style={{ padding: '20px', borderTop: '1px solid #1e293b' }}>
                    <Link to="/cambiar-password" style={{ color: '#cbd5e1', textDecoration: 'none', display: 'block', marginBottom: '15px', fontSize: '0.9rem' }}>Configuración</Link>
                    <button onClick={handleLogout} style={{ width: '100%', background: 'transparent', border: '1px solid #475569', color: '#f8fafc', padding: '10px', borderRadius: '4px', cursor: 'pointer' }}>
                        Cerrar Sesión
                    </button>
                </div>
            </div>

            {/* Contenido Principal */}
            <div style={estilos.mainContent}>
                <div style={estilos.header}>
                    <div>
                        <h1 style={{ margin: 0, color: '#0f172a', fontSize: '2rem' }}>Panel de Control</h1>
                        <span style={{ color: '#64748b' }}>Bienvenido al sistema ERP integrado</span>
                    </div>
                </div>

                <h3 style={{ color: '#334155', marginBottom: '20px' }}>Accesos Rápidos</h3>
                <div style={estilos.grid}>
                    <Link to="/registro-equipo" className="modern-card card-hover" style={{ borderTop: '4px solid #2563eb', textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Nuevo Ingreso</h3>
                        <p style={{ margin: 0, color: '#64748b' }}>Apertura de órdenes de trabajo en mostrador.</p>
                    </Link>

                    <Link to="/reparaciones?modo=personal" className="modern-card card-hover" style={{ borderTop: '4px solid #059669', textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Trabajos Pendientes</h3>
                        <p style={{ margin: 0, color: '#64748b' }}>Gestionar y diagnosticar equipos asignados.</p>
                    </Link>

                    <Link to="/facturacion" className="modern-card card-hover" style={{ borderTop: '4px solid #8b5cf6', textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Módulo de Cobros</h3>
                        <p style={{ margin: 0, color: '#64748b' }}>Emisión de comprobantes para equipos listos.</p>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;