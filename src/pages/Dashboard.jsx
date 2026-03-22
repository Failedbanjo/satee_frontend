/**
 * autor: Alexis Jair Patiño Cisneros
 * fecha: 03/03/2026
 * descripción: Dashboard Administrativo. Diseño responsivo adaptado a estilos globales.
 * Enruta a los distintos módulos del ERP validando los permisos de acceso.
 */

import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();

    // Recuperación de credenciales y roles desde el almacenamiento seguro
    const usuario = sessionStorage.getItem('usuarioLogueado') || 'Usuario';
    const rol = sessionStorage.getItem('rolUsuario') || 'Sin Rol';

    const manejarCierreSesion = (e) => {
        e.preventDefault();
        sessionStorage.clear();
        navigate('/login');
    };

    const estilos = {
        sidebarHeader: { padding: '30px 20px', borderBottom: '1px solid #1e293b' },
        navItem: { display: 'block', padding: '16px 20px', color: '#cbd5e1', textDecoration: 'none', borderBottom: '1px solid #1e293b', transition: 'background 0.2s' },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap', gap: '20px' },
        grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' }
    };

    return (
        <div className="dashboard-layout">
            {/* Sidebar Fija */}
            <div className="sidebar-fija">
                <div style={estilos.sidebarHeader}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', letterSpacing: '1px' }}>SATEE</h2>
                    <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#94a3b8' }}>
                        <div>Operador: <strong>{usuario}</strong></div>
                        <div>Nivel: {rol}</div>
                    </div>
                </div>

                <div style={{ flexGrow: 1, paddingTop: '20px' }}>
                    <div style={{ padding: '0 20px 10px 20px', fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Operaciones</div>
                    <Link to="/registro-equipo" style={estilos.navItem}>Apertura de Órdenes</Link>
                    <Link to={`/reparaciones?modo=${rol === 'PROPIETARIO' ? 'global' : 'personal'}`} style={estilos.navItem}>Panel de Reparaciones</Link>
                    <Link to="/facturacion" style={estilos.navItem}>Facturación</Link>

                    {rol === 'PROPIETARIO' && (
                        <>
                            <div style={{ padding: '30px 20px 10px 20px', fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase' }}>Administración</div>
                            <Link to="/inventario" style={estilos.navItem}>Inventario</Link>
                            <Link to="/empleados" style={estilos.navItem}>Personal</Link>
                            <Link to="/auditoria" style={estilos.navItem}>Auditoría</Link>
                        </>
                    )}
                </div>

                <div style={{ padding: '20px', borderTop: '1px solid #1e293b' }}>
                    <Link to="/cambiar-password" style={{ color: '#cbd5e1', textDecoration: 'none', display: 'block', marginBottom: '15px', fontSize: '0.9rem' }}>Configuración</Link>
                    <button onClick={manejarCierreSesion} style={{ width: '100%', background: 'transparent', border: '1px solid #475569', color: '#f8fafc', padding: '10px', borderRadius: '4px', cursor: 'pointer' }}>
                        Cerrar Sesión
                    </button>
                </div>
            </div>

            {/* Contenido Principal */}
            <div className="main-content">
                <div style={estilos.header}>
                    <div>
                        <h1 style={{ margin: '0 0 5px 0', color: '#0f172a', fontSize: '2.2rem' }}>Portal Operativo SATEE</h1>
                        <span style={{ color: '#64748b', fontSize: '1.05rem' }}>Bienvenido al sistema, <strong>{usuario}</strong></span>
                    </div>
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <Link to="/cambiar-password" className="btn btn-secondary" style={{ padding: '10px 20px' }}>Seguridad</Link>
                        <button onClick={manejarCierreSesion} className="btn" style={{ background: '#dc2626', color: 'white', padding: '10px 20px', border: 'none' }}>Cerrar Sesión</button>
                    </div>
                </div>

                <h3 style={{ color: '#334155', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '20px' }}>Módulos Operativos</h3>
                <div style={estilos.grid}>
                    <Link to="/registro-equipo" className="modern-card card-hover" style={{ borderTop: '4px solid #2563eb', textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Apertura de Órdenes</h3>
                        <p style={{ margin: 0, color: '#64748b' }}>Ingreso de equipos a taller e instalaciones externas.</p>
                    </Link>

                    <Link to={`/reparaciones?modo=${rol === 'PROPIETARIO' ? 'global' : 'personal'}`} className="modern-card card-hover" style={{ borderTop: '4px solid #059669', textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Panel de Reparaciones</h3>
                        <p style={{ margin: 0, color: '#64748b' }}>Gestión de diagnósticos, mano de obra y materiales.</p>
                    </Link>

                    <Link to="/facturacion" className="modern-card card-hover" style={{ borderTop: '4px solid #8b5cf6', textDecoration: 'none', color: 'inherit' }}>
                        <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Módulo de Facturación</h3>
                        <p style={{ margin: 0, color: '#64748b' }}>Procesamiento de cobros y emisión de comprobantes.</p>
                    </Link>
                </div>

                {rol === 'PROPIETARIO' && (
                    <>
                        <h3 style={{ color: '#334155', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px', marginBottom: '20px' }}>Módulos Gerenciales</h3>
                        <div style={estilos.grid}>
                            <Link to="/inventario" className="modern-card card-hover" style={{ borderTop: '4px solid #f59e0b', textDecoration: 'none', color: 'inherit' }}>
                                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Control de Inventario</h3>
                                <p style={{ margin: 0, color: '#64748b' }}>Administración de catálogo, precios y existencias.</p>
                            </Link>

                            <Link to="/empleados" className="modern-card card-hover" style={{ borderTop: '4px solid #6366f1', textDecoration: 'none', color: 'inherit' }}>
                                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Gestión de Personal</h3>
                                <p style={{ margin: 0, color: '#64748b' }}>Administración de credenciales y roles del sistema.</p>
                            </Link>

                            <Link to="/auditoria" className="modern-card card-hover" style={{ borderTop: '4px solid #0f172a', textDecoration: 'none', color: 'inherit' }}>
                                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.15rem' }}>Auditoría de Materiales</h3>
                                <p style={{ margin: 0, color: '#64748b' }}>Registro general de salidas de bodega por órdenes de trabajo.</p>
                            </Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Dashboard;