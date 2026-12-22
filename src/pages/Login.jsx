import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import '../login.css';

export default function Login() {
  const { login, register } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [tipoAcceso, setTipoAcceso]       = useState('estudiante'); // 'estudiante' | 'admin'
  const [isRegistering, setIsRegistering] = useState(false);

  // Campos para login
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Campos para registro de nuevo estudiante
  const [nombre, setNombre]         = useState('');
  const [dni, setDni]               = useState('');
  const [regEmail, setRegEmail]     = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [error, setError]           = useState('');
  const [loading, setLoading]       = useState(false);

  // Detectar si viene con ?modo=registro desde Home
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('modo') === 'registro') {
      setTipoAcceso('estudiante');
      setIsRegistering(true);
    }
  }, [location.search]);

  const demoCreds = {
    estudiante: {
      email: 'maria@nova.edu',
      password: 'est1234',
      titulo: 'Bienvenido a',
      resaltado: 'Nova Academy',
      subtitulo: 'Ingresa para consultar tus pensiones y pagos.',
      badgeLabel: 'Estudiante',
      badgeIcon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
          <path d="M6 12v5c3 3 9 3 12 0v-5"/>
        </svg>
      ),
      pillTextTitle: 'Tus pensiones,',
      pillTextSubtitle: 'claras y en un solo lugar',
      photoUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&fm=webp&w=700&q=75'
    },
    admin: {
      email: 'admin@nova.edu',
      password: 'admin1234',
      titulo: 'Bienvenido,',
      resaltado: 'administrador',
      subtitulo: 'Accede al panel de gestión de pensiones y pagos.',
      badgeLabel: 'Administrador',
      badgeIcon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
      ),
      pillTextTitle: 'Gestión de pensiones',
      pillTextSubtitle: '',
      photoUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&fm=webp&w=700&q=75'
    }
  };

  const cambiarModo = (rol) => {
    setTipoAcceso(rol);
    if (rol === 'admin') {
      setIsRegistering(false);
    }
    setError('');
  };

  const cargarDemo = (rol) => {
    setTipoAcceso(rol);
    setIsRegistering(false);
    setIdentifier(demoCreds[rol].email);
    setPassword(demoCreds[rol].password);
    setError('');
  };

  // Submit Login
  async function submitLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    let loginEmail = identifier.trim().toLowerCase();
    if (!loginEmail.includes('@')) {
      if (loginEmail === 'admin') loginEmail = 'admin@nova.edu';
      else if (loginEmail === 'maria') loginEmail = 'maria@nova.edu';
    }

    const result = await login(loginEmail, password);
    setLoading(false);

    if (!result.ok) {
      setError(result.message || 'Credenciales incorrectas. Verifica tu usuario y contraseña.');
      return;
    }

    const rol = (result.user?.rol || result.user?.role || '').toLowerCase();
    navigate(rol === 'admin' ? '/admin/panel' : '/estudiante/panel');
  }

  // Submit Registro de nuevo estudiante
  async function submitRegister(e) {
    e.preventDefault();
    setError('');

    const cleanDni = dni.trim();
    if (!/^\d{8}$/.test(cleanDni)) {
      setError('El DNI debe tener exactamente 8 dígitos numéricos.');
      return;
    }

    if (regPassword.length < 4) {
      setError('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    setLoading(true);
    const result = await register({
      nombre: nombre.trim(),
      email: regEmail.trim().toLowerCase(),
      password: regPassword,
      dni: cleanDni
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.message || 'No se pudo crear la cuenta de estudiante.');
      return;
    }

    alert('✓ Cuenta de estudiante creada exitosamente. Bienvenido a Nova Academy.');
    navigate('/estudiante/panel');
  }

  const current = demoCreds[tipoAcceso];

  return (
    <div className="nova-login-wrapper">
      {/* 1. BARRA SUPERIOR (HEADER) */}
      <header className="nova-login-header">
        <div className="nova-login-header-content">
          <Link to="/" className="nova-login-logo">
            <span className="logo-spark">✦</span>
            <div>
              Nova <strong>Academy</strong>
            </div>
          </Link>

          <nav className="nova-login-nav" aria-label="Navegación principal">
            <Link to="/" className="active">Inicio</Link>
            <Link to="/#como-funciona">¿Cómo funciona?</Link>
            <Link to="/#ciclos">Ciclos y pensiones</Link>
            <Link to="/#contacto">Contacto</Link>
          </nav>

          <Link to="/ingresar" className="nova-login-header-cta">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            Ingresar al sistema
          </Link>
        </div>
      </header>

      {/* 2. SELECTOR DE VISTA SUPERIOR (Acceso Estudiante vs Administrador) */}
      <div className="nova-login-mode-bar">
        <button
          type="button"
          onClick={() => cambiarModo('estudiante')}
          className={`nova-mode-chip ${tipoAcceso === 'estudiante' ? 'active' : ''}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
            <path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
          ACCESO ESTUDIANTE
        </button>

        <button
          type="button"
          onClick={() => cambiarModo('admin')}
          className={`nova-mode-chip ${tipoAcceso === 'admin' ? 'active' : ''}`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
          ACCESO ADMINISTRADOR
        </button>
      </div>

      {/* 3. TARJETA PRINCIPAL DE LOGIN / REGISTRO */}
      <main className="nova-login-main">
        <div className="nova-login-card">

          {/* COLUMNA IZQUIERDA: VISUAL */}
          <div className="nova-login-visual">
            <div className="nova-visual-backdrop" aria-hidden="true" />

            <div className="nova-visual-image-wrapper">
              {tipoAcceso === 'estudiante' ? (
                <img
                  src={current.photoUrl}
                  alt="Estudiantes de Nova Academy"
                  className="nova-visual-photo"
                  width="500"
                  height="540"
                  fetchPriority="high"
                  decoding="async"
                  loading="eager"
                />
              ) : (
                /* Mockup realista de laptop con el Dashboard de Nova Academy */
                <div className="nova-laptop-mockup">
                  <div className="nova-laptop-frame">
                    <div className="nova-laptop-screen">
                      <div className="nova-laptop-sidebar">
                        <div className="nova-laptop-brand">
                          <span>✦</span> Nova
                        </div>
                        <div className="nova-laptop-item">Mis pensiones</div>
                        <div className="nova-laptop-item" style={{ opacity: 0.7 }}>Mis pagos</div>
                        <div className="nova-laptop-item" style={{ opacity: 0.7 }}>Vencimientos</div>
                        <div className="nova-laptop-item" style={{ opacity: 0.7 }}>Saldos</div>
                      </div>

                      <div className="nova-laptop-content">
                        <div className="nova-laptop-head">
                          <span>▦</span> Gestión de pensiones
                        </div>

                        <div className="nova-laptop-stats">
                          <div className="nova-laptop-stat">
                            <span>Total ciclos</span>
                            <strong>3</strong>
                          </div>
                          <div className="nova-laptop-stat">
                            <span>Estudiantes</span>
                            <strong>245</strong>
                          </div>
                          <div className="nova-laptop-stat">
                            <span>Pendientes</span>
                            <strong style={{ fontSize: '7px' }}>S/ 12,300.00</strong>
                          </div>
                        </div>

                        <div className="nova-laptop-charts">
                          <div className="nova-laptop-chart-box">
                            <span style={{ fontSize: '7px', color: '#53647f', fontWeight: 'bold' }}>
                              Recaudación del ciclo
                            </span>
                            <div className="nova-laptop-bars">
                              <div className="nova-laptop-bar" style={{ height: '35%' }} />
                              <div className="nova-laptop-bar" style={{ height: '60%' }} />
                              <div className="nova-laptop-bar" style={{ height: '45%' }} />
                              <div className="nova-laptop-bar" style={{ height: '80%' }} />
                              <div className="nova-laptop-bar" style={{ height: '95%' }} />
                            </div>
                          </div>

                          <div className="nova-laptop-chart-box" style={{ textAlign: 'center' }}>
                            <div className="nova-laptop-donut">
                              <div className="nova-laptop-donut-hole">78%</div>
                            </div>
                            <span style={{ fontSize: '6.5px', color: '#008c88', fontWeight: 'bold', display: 'block', marginTop: '2px' }}>
                              Pagado
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* FLOATING PILL BADGE INFERIOR */}
              <div className="nova-visual-floating-pill">
                <div className="nova-pill-icon-circle">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="8" cy="8" r="6"/>
                    <path d="M18.09 10.37A6 6 0 1 1 10.34 18"/>
                    <path d="M7 6h1v4"/>
                    <path d="m16.71 13.88.7.71-2.82 2.82"/>
                  </svg>
                </div>

                <div className="nova-pill-text">
                  <strong>
                    {current.pillTextTitle}
                    <span className="nova-sparkle-rays">ˊˋ</span>
                  </strong>
                  {current.pillTextSubtitle && (
                    <span>{current.pillTextSubtitle}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: FORMULARIO (LOGIN O REGISTRO) */}
          <div className="nova-login-form-area">
            <div className="nova-form-header">
              <h1 className="nova-form-title">
                {isRegistering ? (
                  <>
                    Crea tu cuenta de<br />
                    Estudiante
                    <span className="nova-title-spark">ˊˋ</span>
                  </>
                ) : (
                  <>
                    {current.titulo}<br />
                    {current.resaltado}
                    <span className="nova-title-spark">ˊˋ</span>
                  </>
                )}
              </h1>

              <p className="nova-form-subtitle">
                {isRegistering
                  ? 'Regístrate para consultar tus pensiones, inscribirte y pagar en línea.'
                  : current.subtitulo}
              </p>

              {/* Botón Badge de Rol */}
              <button
                type="button"
                className="nova-role-pill-badge"
                onClick={() => cambiarModo(tipoAcceso === 'estudiante' ? 'admin' : 'estudiante')}
                title="Haz clic para cambiar de tipo de acceso"
              >
                {current.badgeIcon}
                <span>{current.badgeLabel}</span>
                <span className="switch-hint">Cambiar</span>
              </button>
            </div>

            {/* FORMULARIO DE REGISTRO (E-COMMERCE) */}
            {isRegistering ? (
              <form onSubmit={submitRegister} className="nova-login-form">
                <div className="nova-input-group">
                  <label className="nova-input-label" htmlFor="reg-nombre">
                    Nombre completo
                  </label>
                  <div className="nova-input-box">
                    <span className="nova-input-left-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                    </span>
                    <input
                      id="reg-nombre"
                      type="text"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. Juan Pérez Ramos"
                      required
                      autoComplete="name"
                    />
                  </div>
                </div>

                <div className="nova-input-group">
                  <label className="nova-input-label" htmlFor="reg-dni">
                    DNI (8 dígitos)
                  </label>
                  <div className="nova-input-box">
                    <span className="nova-input-left-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="16" rx="2"/>
                        <line x1="7" y1="8" x2="17" y2="8"/>
                        <line x1="7" y1="12" x2="13" y2="12"/>
                      </svg>
                    </span>
                    <input
                      id="reg-dni"
                      type="text"
                      pattern="[0-9]{8}"
                      maxLength={8}
                      value={dni}
                      onChange={(e) => setDni(e.target.value.replace(/\D/g, ''))}
                      placeholder="8 dígitos numéricos"
                      required
                    />
                  </div>
                </div>

                <div className="nova-input-group">
                  <label className="nova-input-label" htmlFor="reg-email">
                    Correo electrónico
                  </label>
                  <div className="nova-input-box">
                    <span className="nova-input-left-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                        <polyline points="22,6 12,13 2,6"/>
                      </svg>
                    </span>
                    <input
                      id="reg-email"
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="tu.correo@ejemplo.com"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="nova-input-group">
                  <label className="nova-input-label" htmlFor="reg-password">
                    Contraseña
                  </label>
                  <div className="nova-input-box">
                    <span className="nova-input-left-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </span>
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Crea una contraseña"
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="nova-input-toggle-eye"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Ver u ocultar contraseña"
                    >
                      {showPassword ? (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                          <line x1="1" y1="1" x2="23" y2="23"/>
                        </svg>
                      ) : (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="nova-login-error" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="nova-submit-btn"
                  disabled={loading}
                >
                  {loading ? 'Creando cuenta…' : 'Crear mi cuenta de estudiante →'}
                </button>

                <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '13px', color: 'var(--nl-navy-muted)' }}>
                  ¿Ya tienes una cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => { setIsRegistering(false); setError(''); }}
                    style={{ background: 'none', border: 'none', color: 'var(--nl-teal)', fontWeight: 'bold', cursor: 'pointer', padding: 0 }}
                  >
                    Inicia sesión aquí
                  </button>
                </div>
              </form>
            ) : (
              /* FORMULARIO DE INICIO DE SESIÓN */
              <form onSubmit={submitLogin} className="nova-login-form">
                <div className="nova-input-group">
                  <label className="nova-input-label" htmlFor="user-identifier">
                    Usuario o correo
                  </label>
                  <div className="nova-input-box">
                    <span className="nova-input-left-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                    </span>
                    <input
                      id="user-identifier"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Ingresa tu usuario o correo"
                      required
                      autoComplete="username"
                    />
                  </div>
                </div>

                <div className="nova-input-group">
                  <label className="nova-input-label" htmlFor="user-password">
                    Contraseña
                  </label>
                  <div className="nova-input-box">
                    <span className="nova-input-left-icon">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </span>
                    <input
                      id="user-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Ingresa tu contraseña"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="nova-input-toggle-eye"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                    >
                      {showPassword ? (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                          <line x1="1" y1="1" x2="23" y2="23"/>
                        </svg>
                      ) : (
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="nova-forgot-pass-wrap">
                  <a
                    href="#recuperar"
                    onClick={(e) => {
                      e.preventDefault();
                      alert('Para restablecer tu contraseña, por favor contacta a secretaría o soporte de Nova Academy.');
                    }}
                    className="nova-forgot-pass"
                  >
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>

                {error && (
                  <div className="nova-login-error" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="nova-submit-btn"
                  disabled={loading}
                >
                  {loading ? 'Ingresando…' : 'Iniciar sesión →'}
                </button>

                {/* Alternar a Registro si es Estudiante */}
                {tipoAcceso === 'estudiante' && (
                  <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '13px', color: 'var(--nl-navy-muted)' }}>
                    ¿Eres nuevo estudiante?{' '}
                    <button
                      type="button"
                      onClick={() => { setIsRegistering(true); setError(''); }}
                      style={{ background: 'none', border: 'none', color: 'var(--nl-teal)', fontWeight: 'bold', cursor: 'pointer', padding: 0 }}
                    >
                      Crea tu cuenta aquí
                    </button>
                  </div>
                )}
              </form>
            )}

            {/* ENLACE: Volver al inicio */}
            <div className="nova-back-home">
              <Link to="/">
                ← Volver al inicio
              </Link>
            </div>

            {/* DEMOSTRACIÓN RÁPIDA (autocompletar) */}
            <div className="nova-quick-demo">
              <span><strong>Acceso rápido:</strong> Autocompletar cuenta</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => cargarDemo('estudiante')}
                  className="nova-quick-demo-btn"
                >
                  Estudiante
                </button>
                <button
                  type="button"
                  onClick={() => cargarDemo('admin')}
                  className="nova-quick-demo-btn"
                >
                  Administrador
                </button>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
