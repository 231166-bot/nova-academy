import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function NotFound({ insideLayout = false, user = null, backUrl, backLabel }) {
  const location = useLocation();

  const isEstudiante = user?.role === 'estudiante' || user?.role === 'student' || user?.rol === 'estudiante';
  const isAdmin = user?.role === 'admin' || user?.rol === 'admin';

  const defaultBackUrl = backUrl || (
    isAdmin ? '/admin/panel' :
    isEstudiante ? '/estudiante/panel' : '/'
  );

  const defaultBackLabel = backLabel || (
    isAdmin ? 'Volver al panel de administración' :
    isEstudiante ? 'Volver a mi panel' : 'Volver al inicio'
  );

  if (insideLayout) {
    return (
      <div style={{ maxWidth: '800px', margin: '20px 0' }}>
        <span className="eyebrow" style={{ color: '#008c88', fontWeight: 'bold', fontSize: '0.85rem' }}>
          ERROR 404 · NO ENCONTRADO
        </span>
        <h1 style={{ marginTop: '10px', marginBottom: '10px', color: '#0a1b42' }}>404 — Página no encontrada</h1>
        <p style={{ fontSize: '1.05rem', color: '#53647f', lineHeight: '1.6' }}>
          La ruta <code style={{ background: '#e6f7f5', color: '#007470', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>{location.pathname}</code> no existe dentro de esta sección del sistema.
        </p>
        
        <div className="card" style={{ marginTop: '24px', borderLeft: '4px solid #008c88' }}>
          <h3 style={{ marginTop: 0, color: '#0a1b42' }}>Detalles del error HTTP 404</h3>
          <p style={{ margin: '8px 0' }}>
            El código de estado <strong>HTTP 404 (Not Found)</strong> indica que el recurso solicitado no fue encontrado en la aplicación.
          </p>
          <p style={{ margin: '8px 0', fontSize: '0.9rem', color: '#53647f' }}>
            Verifica que la dirección URL esté bien escrita o utiliza los accesos del menú lateral.
          </p>
          <div style={{ marginTop: '20px' }}>
            <Link className="btn" to={defaultBackUrl}>
              {defaultBackLabel} →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', background: '#f4f8f8' }}>
      <header className="top" style={{ background: 'transparent', padding: '20px 8%' }}>
        <Link className="brand" to="/" style={{ color: '#0a1b42', fontWeight: 800 }}>✦ NOVA <small style={{ color: '#008c88' }}>ACADEMY</small></Link>
      </header>
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div className="login-card" style={{ maxWidth: '580px', width: '100%', textAlign: 'center', margin: '20px auto', background: '#ffffff', borderRadius: '18px', border: '1px solid #d7eae7', boxShadow: '0 10px 30px rgba(0, 140, 136, 0.08)' }}>
          <span className="eyebrow" style={{ color: '#008c88', fontSize: '0.9rem', fontWeight: 'bold', letterSpacing: '2px' }}>
            ERROR 404
          </span>
          <h1 style={{ fontSize: '2.5rem', margin: '14px 0 10px', color: '#0a1b42' }}>
            Página no encontrada
          </h1>
          <p style={{ fontSize: '1rem', color: '#53647f', lineHeight: '1.6', margin: '0 0 20px' }}>
            La ruta <code style={{ background: '#e6f7f5', color: '#007470', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' }}>{location.pathname}</code> no existe o no se encuentra disponible.
          </p>

          <div className="demo" style={{ textAlign: 'left', margin: '20px 0', background: '#f0fbf9', border: '1px solid #ccece7', color: '#0a1b42', borderRadius: '8px' }}>
            <strong>Detalles del error HTTP:</strong><br/>
            • <strong>Código de estado:</strong> 404 Not Found<br/>
            • <strong>Ruta solicitada:</strong> {location.pathname}<br/>
            • <strong>Descripción:</strong> No existe ninguna página ni recurso asignado a esta dirección.
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '25px' }}>
            <Link className="btn" to={defaultBackUrl}>
              {defaultBackLabel} →
            </Link>
            <Link className="btn gold" to="/">
              Ir al inicio
            </Link>
          </div>
        </div>
      </main>
      <footer style={{ background: 'transparent', color: '#53647f', padding: '16px', textAlign: 'center', fontSize: '0.8rem' }}>
        © Nova Academy · Error 404 Not Found
      </footer>
    </div>
  );
}

