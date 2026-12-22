import React from "react";
import { Link } from "react-router-dom";
import "../landing.css";

const cycles = [
  {
    name: "Primera Opción",
    description: "Preparación para estudiantes que buscan alcanzar su meta.",
    price: "700.00",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
        <path d="M6 12v5c3 3 9 3 12 0v-5"/>
      </svg>
    ),
  },
  {
    name: "Ordinario",
    description: "Una preparación constante para tu examen de admisión.",
    price: "600.00",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
    ),
  },
  {
    name: "Intensivo",
    description: "Refuerza tus conocimientos y prepárate para el examen.",
    price: "500.00",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
  },
];

const benefits = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2"/>
        <line x1="2" y1="10" x2="22" y2="10"/>
      </svg>
    ),
    title: "Consulta tus pensiones",
    description:
      "Revisa la información de tus cuotas de manera sencilla.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    title: "Revisa tus pagos",
    description:
      "Accede a tu historial de pagos y verifica su estado.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
    title: "Mantente al día",
    description:
      "Consulta tus vencimientos y conoce tus cuotas pendientes.",
  },
];

function Home() {
  return (
    <div className="nova-home">
      {/* MENÚ SUPERIOR */}
      <header className="nova-header">
        <div className="nova-container nova-header-content">
          <a href="#inicio" className="nova-logo">
            <span className="nova-logo-icon">✦</span>

            <span className="nova-logo-text">
              Nova <strong>Academy</strong>
            </span>
          </a>

          <nav className="nova-nav" aria-label="Navegación principal">
            <a href="#inicio">Inicio</a>
            <a href="#como-funciona">¿Cómo funciona?</a>
            <a href="#ciclos">Ciclos y pensiones</a>
            <a href="#contacto">Contacto</a>
          </nav>

          <Link to="/ingresar" className="nova-button nova-button-small">
            Ingresar al sistema
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>

      <main>
        {/* PORTADA */}
        <section className="nova-hero" id="inicio">
          <div className="nova-container nova-hero-content">
            <div className="nova-hero-text">
              <span className="nova-badge">
                ✦ Tu academia, siempre contigo
              </span>

              <h1>
                Tus pensiones,
                <br />
                claras y en <span>un solo lugar.</span>
              </h1>

              <p>
                Consulta tus cuotas, revisa tus pagos y mantente al día
                con Nova Academy.
              </p>

              <div className="nova-hero-buttons">
                <a
                  href="#como-funciona"
                  className="nova-button nova-button-outline"
                >
                  Conoce cómo funciona
                  <span aria-hidden="true">→</span>
                </a>
              </div>

              <div className="nova-hero-note">
                <span className="nova-note-icon">✓</span>
                Información organizada para tu tranquilidad.
              </div>
            </div>

            {/* Vista ilustrativa; no muestra datos reales */}
            <div className="nova-preview-wrapper">
              <div className="nova-preview-label">Vista referencial</div>

              <div className="nova-preview">
                <div className="nova-preview-sidebar">
                  <div className="nova-preview-logo">
                    <span>✦</span> Nova
                  </div>

                  <div className="nova-preview-menu active">
                    ▦ <span>Mis pensiones</span>
                  </div>

                  <div className="nova-preview-menu">
                    ▤ <span>Mis pagos</span>
                  </div>

                  <div className="nova-preview-menu">
                    ◷ <span>Vencimientos</span>
                  </div>
                </div>

                <div className="nova-preview-main">
                  <div className="nova-preview-heading">
                    <div>
                      <small>BIENVENIDO</small>
                      <h3>Mis pensiones</h3>
                    </div>

                    <span className="nova-preview-avatar">N</span>
                  </div>

                  <div className="nova-preview-cards">
                    <div className="nova-preview-card">
                      <span>Cuota pendiente</span>
                      <strong>S/ 600.00</strong>
                    </div>

                    <div className="nova-preview-card">
                      <span>Vencimiento</span>
                      <strong>15 de marzo</strong>
                    </div>
                  </div>

                  <div className="nova-preview-history">
                    <h4>Historial de pagos</h4>

                    <div className="nova-preview-row">
                      <span>Cuota anterior</span>
                      <strong>S/ 600.00</strong>
                      <span className="nova-paid">Pagado</span>
                    </div>

                    <div className="nova-preview-row">
                      <span>Cuota anterior</span>
                      <strong>S/ 600.00</strong>
                      <span className="nova-paid">Pagado</span>
                    </div>
                  </div>

                  <p className="nova-preview-disclaimer">
                    Vista referencial del sistema
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BENEFICIOS */}
        <section className="nova-benefits">
          <div className="nova-container nova-benefits-grid">
            {benefits.map((benefit) => (
              <article className="nova-benefit-card" key={benefit.title}>
                <div className="nova-benefit-icon">{benefit.icon}</div>

                <div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* CÓMO FUNCIONA */}
        <section className="nova-section" id="como-funciona">
          <div className="nova-container">
            <div className="nova-section-heading">
              <span>ASÍ DE FÁCIL FUNCIONA</span>

              <h2>Consulta tus pensiones en tres pasos</h2>

              <p>
                Accede a la información de tus pagos desde un solo lugar.
              </p>
            </div>

            <div className="nova-steps-grid">
              <article className="nova-step">
                <span className="nova-step-number">01</span>
                <div className="nova-step-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </div>
                <h3>Ingresa a tu cuenta</h3>
                <p>Accede al sistema con tus credenciales.</p>
              </article>

              <article className="nova-step">
                <span className="nova-step-number">02</span>
                <div className="nova-step-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
                  </svg>
                </div>
                <h3>Consulta tus cuotas</h3>
                <p>Revisa tus pensiones y fechas de vencimiento.</p>
              </article>

              <article className="nova-step">
                <span className="nova-step-number">03</span>
                <div className="nova-step-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                </div>
                <h3>Revisa tus pagos</h3>
                <p>Consulta el estado de tus pagos registrados.</p>
              </article>
            </div>
          </div>
        </section>

        {/* CICLOS */}
        <section className="nova-section nova-cycles-section" id="ciclos">
          <div className="nova-container">
            <div className="nova-section-heading">
              <span>CICLOS Y PENSIONES</span>

              <h2>Conoce nuestros ciclos</h2>

              <p>
                Encuentra el ciclo que mejor se adapte a tu preparación
                preuniversitaria.
              </p>
            </div>

            <div className="nova-cycles-grid">
              {cycles.map((cycle) => (
                <article className="nova-cycle-card" key={cycle.name}>
                  <div className="nova-cycle-top">
                    <span className="nova-cycle-icon">{cycle.icon}</span>
                    <span className="nova-cycle-tag">Ciclo</span>
                  </div>

                  <h3>{cycle.name}</h3>
                  <p>{cycle.description}</p>

                  <div className="nova-cycle-price">
                    <span>Monto referencial</span>
                    <strong>S/ {cycle.price}</strong>
                  </div>

                  <Link
                    to="/ingresar?modo=registro"
                    className="nova-button nova-cycle-button"
                  >
                    Inscribirme ahora
                    <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>

            <p className="nova-cycle-note">
              Los montos mostrados son referenciales.
            </p>
          </div>
        </section>

        {/* ACCESO */}
        <section className="nova-section nova-access-section">
          <div className="nova-container">
            <div className="nova-access-card">
              <div>
                <span className="nova-access-label">
                  TU INFORMACIÓN EN UN SOLO LUGAR
                </span>

                <h2>Accede a tu cuenta</h2>

                <p>
                  Consulta tus pensiones, revisa tus pagos y mantén el
                  control de tus cuotas en Nova Academy.
                </p>
              </div>

              <div className="nova-access-illustration" aria-hidden="true">
                <div className="nova-access-circle">✦</div>

                <div className="nova-access-floating">
                  <span>✓</span>
                  <div>
                    <strong>Información organizada</strong>
                    <small>Tus pensiones en un solo lugar</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACTO */}
        <section className="nova-contact-section" id="contacto">
          <div className="nova-container nova-contact-content">
            <div>
              <span className="nova-contact-label">ESTAMOS PARA AYUDARTE</span>
              <h2>Conversemos sobre tu futuro</h2>
              <p>
                ¿Tienes dudas sobre nuestros ciclos o pensiones?
                Comunícate con la academia para obtener más información.
              </p>
            </div>


          </div>
        </section>
      </main>

      {/* PIE DE PÁGINA */}
      <footer className="nova-footer">
        <div className="nova-container nova-footer-content">
          <div>
            <a href="#inicio" className="nova-logo nova-footer-logo">
              <span className="nova-logo-icon">✦</span>

              <span className="nova-logo-text">
                Nova <strong>Academy</strong>
              </span>
            </a>

            <p>Preparación preuniversitaria en Abancay.</p>
          </div>

          <div className="nova-footer-links">
            <a href="#inicio">Inicio</a>
            <a href="#como-funciona">¿Cómo funciona?</a>
            <a href="#ciclos">Ciclos y pensiones</a>
            <a href="#contacto">Contacto</a>
          </div>
        </div>

        <div className="nova-container nova-footer-bottom">
          © {new Date().getFullYear()} Nova Academy. Todos los derechos reservados.
        </div>
      </footer>
    </div>
  );
}

export default Home;