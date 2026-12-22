import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Layout({ role, setUser, children }) {
  const { backendConnected, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = (e) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    if (!confirm('¿Confirmas que deseas cerrar tu sesión?')) {
      return;
    }
    if (logout) {
      logout();
    } else if (setUser) {
      setUser(null);
    }
    navigate('/');
  };

  const links = role === 'admin'
    ? [
      ['panel', 'Resumen'],
      ['estudiantes', 'Estudiantes'],
      ['ciclos', 'Ciclos'],
      ['inscripciones', 'Inscripciones'],
      ['pagos', 'Pagos y cuotas'],
      ['comprobantes', 'Comprobantes'],
      ['reportes', 'Reportes']
    ]
    : [
      ['panel', 'Mi panel'],
      ['matricula', 'Matricularme'],
      ['comprobantes', 'Mis comprobantes'],
      ['historial', 'Historial de pagos'],
      ['perfil', 'Mi perfil']
    ];

  return (
    <div className="shell">
      <aside>
        <Link className="brand" to="/">
          <span className="brand-icon">✦</span>
          <div>
            Nova <small>ACADEMY</small>
          </div>
        </Link>
        <p className="side-label">{role === 'admin' ? 'ADMINISTRACIÓN' : 'ESTUDIANTE'}</p>
        <nav>
          {links.map(([path, label]) => (
            <NavLink key={path} to={`/${role}/${path}`}>{label}</NavLink>
          ))}
        </nav>
        <Link className="logout" to="/" onClick={handleLogout}>Cerrar sesión →</Link>
      </aside>
      <main className="content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '10px' }}>
          <div className="notice" style={{ margin: 0 }}>SISTEMA ACADÉMICO · NOVA ACADEMY</div>
          <span style={{
            fontSize: '0.75rem',
            padding: '5px 12px',
            borderRadius: '20px',
            fontWeight: 'bold',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: backendConnected ? '#e6f7ec' : '#fff3cd',
            color: backendConnected ? '#1e7e34' : '#856404',
            border: `1px solid ${backendConnected ? '#c3e6cb' : '#ffeeba'}`
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: backendConnected ? '#28a745' : '#e0a800',
              display: 'inline-block'
            }}></span>
            {backendConnected ? 'Servidor conectado' : 'Modo local'}
          </span>
        </div>
        {children}
      </main>
    </div>
  );
}
