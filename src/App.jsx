import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { money } from './data/mockData';
import { useApp } from './context/AppContext';
import Login from './pages/Login';

const Home          = lazy(() => import('./pages/Home'));
const Students      = lazy(() => import('./pages/Students'));
const Cycles        = lazy(() => import('./pages/Cycles'));
const Enroll        = lazy(() => import('./pages/Enroll'));
const StudentEnroll = lazy(() => import('./pages/StudentEnroll'));
const NotFound      = lazy(() => import('./pages/NotFound'));
const Layout        = lazy(() => import('./components/Layout'));
const Stat          = lazy(() => import('./components/Stat'));
const FeeTable      = lazy(() => import('./components/FeeTable'));
const Payments      = lazy(() => import('./components/Payments'));
const ReceiptForm   = lazy(() => import('./components/ReceiptForm'));
const Receipts      = lazy(() => import('./components/Receipts'));
const Reports       = lazy(() => import('./components/Reports'));
const Profile       = lazy(() => import('./components/Profile'));
const AdminPayments = lazy(() => import('./pages/AdminPayments'));

function AdminRouteWrapper({ user, children }) {
  const location = useLocation();
  const validAdminRoutes = [
    '/admin',
    '/admin/',
    '/admin/panel',
    '/admin/estudiantes',
    '/admin/ciclos',
    '/admin/inscripciones',
    '/admin/pagos',
    '/admin/reportes',
    '/admin/comprobantes'
  ];
  const path = location.pathname.replace(/\/$/, '') || '/admin';

  if (user?.role === 'admin' || user?.rol === 'admin') {
    return children;
  }

  // Si no está autenticado pero la ruta no existe (ej. /admin/z), mostrar 404
  if (!validAdminRoutes.includes(path)) {
    return <NotFound user={user} backUrl="/ingresar" backLabel="Ir a iniciar sesión" />;
  }

  // Si la ruta sí existe pero no tiene sesión, redirigir al login
  return <Navigate to="/ingresar" replace />;
}

function StudentRouteWrapper({ user, children }) {
  const location = useLocation();
  const validStudentRoutes = [
    '/estudiante',
    '/estudiante/',
    '/estudiante/panel',
    '/estudiante/matricula',
    '/estudiante/comprobantes',
    '/estudiante/perfil',
    '/estudiante/historial'
  ];
  const path = location.pathname.replace(/\/$/, '') || '/estudiante';

  if (user?.role === 'student' || user?.role === 'estudiante' || user?.rol === 'estudiante') {
    return children;
  }

  if (!validStudentRoutes.includes(path)) {
    return <NotFound user={user} backUrl="/ingresar" backLabel="Ir a iniciar sesión" />;
  }

  return <Navigate to="/ingresar" replace />;
}

export default function App() {
  const {
    students,
    setStudents,
    cycles,
    setCycles,
    fees,
    setFees,
    payments,
    receipts,
    setReceipts,
    user,
    setUser,
    paid,
    balance,
    feeLabel,
    studentName,
    studentFees,
    addPayment,
    review
  } = useApp();

  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
        <Route path="/" element={<Home cycles={cycles} />} />
        <Route path="/ingresar" element={<Login user={user} setUser={setUser} />} />
        <Route path="/login" element={<Navigate to="/ingresar" replace />} />

        {/* Panel de Administración */}
        <Route
          path="/admin/*"
          element={
            <AdminRouteWrapper user={user}>
              <Layout role="admin" setUser={setUser}>
                <Routes>
                  <Route path="" element={<Navigate to="panel" replace />} />
                  <Route
                    path="panel"
                    element={
                      <>
                        <h1>Resumen general</h1>
                        <p>La actividad de tu academia, en un solo lugar.</p>
                        <div className="cards">
                          <Stat label="Estudiantes" value={students.length} />
                          <Stat label="Recaudado" value={money(payments.reduce((s, p) => s + Number(p.monto ?? p.amount ?? 0), 0))} />
                          <Stat label="Saldo pendiente" value={money(fees.reduce((s, f) => s + balance(f), 0))} />
                          <Stat label="Comprobantes por revisar" value={receipts.filter(r => r.estado === 'Pendiente').length} />
                        </div>
                        <h2>Últimos pagos</h2>
                        <Payments payments={payments} fees={fees} students={students} />
                      </>
                    }
                  />
                  <Route path="estudiantes" element={<Students students={students} setStudents={setStudents} fees={fees} />} />
                  <Route path="ciclos" element={<Cycles cycles={cycles} setCycles={setCycles} fees={fees} />} />
                  <Route path="inscripciones" element={<Enroll students={students} cycles={cycles} fees={fees} setFees={setFees} />} />
                  <Route path="pagos" element={<AdminPayments />} />
                  <Route path="reportes" element={<Reports fees={fees} payments={payments} students={students} cycles={cycles} paid={paid} balance={balance} />} />
                  <Route
                    path="comprobantes"
                    element={
                      <>
                        <h1>Revisión de comprobantes</h1>
                        <Receipts receipts={receipts} fees={fees} studentName={studentName} review={review} />
                      </>
                    }
                  />
                  {/* Cualquier ruta desconocida bajo /admin/ muestra el Error 404 */}
                  <Route path="*" element={<NotFound insideLayout backUrl="/admin/panel" backLabel="Volver al panel" />} />
                </Routes>
              </Layout>
            </AdminRouteWrapper>
          }
        />

        {/* Panel de Estudiante */}
        <Route
          path="/estudiante/*"
          element={
            <StudentRouteWrapper user={user}>
              <Layout role="estudiante" setUser={setUser}>
                <Routes>
                  <Route path="" element={<Navigate to="panel" replace />} />
                  <Route
                    path="panel"
                    element={
                      <>
                        <h1>Hola, {user?.nombre || 'Estudiante'}</h1>
                        <p>Consulta tus cuotas y mantén tus pagos al día.</p>

                        {studentFees.length === 0 && (
                          <div
                            style={{
                              background: '#f0fdf9',
                              border: '1.5px solid #a7f3d0',
                              borderRadius: '12px',
                              padding: '22px 24px',
                              marginBottom: '28px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '16px',
                              boxShadow: '0 4px 14px rgba(0, 140, 136, 0.05)'
                            }}
                          >
                            <div>
                              <h3 style={{ margin: '0 0 4px 0', color: '#065f46', fontSize: '1.15rem' }}>
                                ¡Aún no estás matriculado en ningún ciclo!
                              </h3>
                              <p style={{ margin: 0, color: '#047857', fontSize: '0.92rem' }}>
                                Elige el ciclo en el que deseas estudiar, realiza tu pago por Yape/Plin y sube tu comprobante para activar tu preparación.
                              </p>
                            </div>
                            <Link
                              to="/estudiante/matricula"
                              className="btn"
                              style={{
                                background: '#008c88',
                                color: '#ffffff',
                                borderColor: '#008c88',
                                padding: '10px 20px',
                                textDecoration: 'none',
                                fontWeight: '700',
                                borderRadius: '8px'
                              }}
                            >
                              Matricularme ahora →
                            </Link>
                          </div>
                        )}

                        <div className="cards">
                          <Stat label="Total de cuotas" value={money(studentFees.reduce((s, f) => s + Number(f.monto), 0))} />
                          <Stat label="Total pagado" value={money(studentFees.reduce((s, f) => s + paid(f.id), 0))} />
                          <Stat label="Saldo pendiente" value={money(studentFees.reduce((s, f) => s + balance(f), 0))} />
                        </div>
                        <h2>Mis cuotas</h2>
                        <FeeTable fees={studentFees} studentName={studentName} paid={paid} balance={balance} />
                      </>
                    }
                  />
                  <Route path="matricula" element={<StudentEnroll />} />
                  <Route
                    path="comprobantes"
                    element={
                      <>
                        <h1>Mis comprobantes</h1>
                        <ReceiptForm fees={studentFees} balance={balance} feeLabel={feeLabel} setReceipts={setReceipts} />
                        <Receipts receipts={receipts.filter(r => studentFees.some(f => f.id === r.fee))} fees={fees} studentName={studentName} />
                      </>
                    }
                  />
                  <Route
                    path="perfil"
                    element={
                      <Profile
                        student={students.find(s => s.usuario_id === user?.id || s.correo === user?.email || s.email === user?.email) || students[0]}
                        cycles={cycles}
                        fees={studentFees}
                      />
                    }
                  />
                  <Route
                    path="historial"
                    element={
                      <>
                        <h1>Historial de pagos</h1>
                        <button className="btn print-button" onClick={() => window.print()}>Imprimir historial</button>
                        <Payments payments={payments.filter(p => studentFees.some(f => f.id === p.fee))} fees={fees} students={students} />
                      </>
                    }
                  />
                  {/* Cualquier ruta desconocida bajo /estudiante/ muestra el Error 404 */}
                  <Route path="*" element={<NotFound insideLayout backUrl="/estudiante/panel" backLabel="Volver a mi panel" />} />
                </Routes>
              </Layout>
            </StudentRouteWrapper>
          }
        />

        {/* Cualquier otra ruta no registrada muestra la página de Error 404 global */}
        <Route path="*" element={<NotFound user={user} />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
