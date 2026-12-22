import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import FeeTable from '../components/FeeTable';
import Payments from '../components/Payments';
import Receipts from '../components/Receipts';

export default function AdminPayments() {
  const {
    fees,
    balance,
    studentName,
    paid,
    payments,
    students,
    cycles,
    receipts,
    review,
    money
  } = useApp();

  const [receiptFilter, setReceiptFilter] = useState('Pendiente');

  const today = new Date().toLocaleDateString('en-CA');

  const isDigital = (method = '') => {
    const value = String(method).toLowerCase();
    return value.includes('yape') || value.includes('plin');
  };

  const webPayments = payments.filter((p) => isDigital(p.metodo || p.method));

  const totalRecaudadoWeb = webPayments
    .filter((p) => (p.estado || p.status || 'Aprobado') === 'Aprobado')
    .reduce((sum, p) => sum + Number(p.monto ?? p.amount ?? 0), 0);

  const pendingReceipts = receipts.filter((r) => r.estado === 'Pendiente');
  const overdueFees = fees.filter((f) => balance(f) > 0 && f.vence && f.vence < today);
  const totalSaldoPendiente = fees.reduce((sum, f) => sum + balance(f), 0);

  const filteredReceipts = useMemo(() => {
    const list = receiptFilter === 'ALL'
      ? receipts
      : receipts.filter((r) => r.estado === receiptFilter);
    return [...list].sort((a, b) => {
      const rank = { Pendiente: 0, Aprobado: 1, Rechazado: 2 };
      return (rank[a.estado] ?? 3) - (rank[b.estado] ?? 3);
    });
  }, [receipts, receiptFilter]);

  const enrollmentCount = useMemo(() => {
    const keys = new Set(fees.map((f) => `${f.student}-${f.cycle}`));
    return keys.size;
  }, [fees]);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '28px' }}>
        <span className="eyebrow">
          Pensiones en línea · Nova Academy
        </span>
        <h1 style={{ margin: '0 0 8px 0', fontSize: '2rem', color: 'var(--navy)' }}>
          Pagos y cuotas
        </h1>
        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--navy-muted)', lineHeight: '1.55', maxWidth: '760px' }}>
          El estudiante elige su ciclo, paga por Yape o Plin y envía el comprobante desde la web.
          Aquí solo supervisas esas matrículas: validas el voucher, sigues el cronograma de cuotas y revisas lo ya acreditado.
        </p>
      </div>

      <div
        style={{
          background: '#f0fdf9',
          border: '1px solid #a7f3d0',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}
      >
        <div style={{ fontSize: '0.9rem', color: '#065f46', lineHeight: 1.5 }}>
          <strong>{enrollmentCount} matrícula{enrollmentCount === 1 ? '' : 's'} web</strong>
          {' '}con cronograma de cuotas.
          Canal oficial: Yape / Plin 987 654 321 · NOVA ACADEMY S.A.C.
        </div>
        <Link
          to="/admin/inscripciones"
          style={{ color: '#007470', fontWeight: 700, fontSize: '0.88rem' }}
        >
          Ver matrículas →
        </Link>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '18px',
          marginBottom: '32px'
        }}
      >
        <Kpi
          label="Recaudado en la web"
          value={money(totalRecaudadoWeb)}
          hint={`${webPayments.length} pagos Yape / Plin`}
          accent="#008c88"
          iconBg="#e6f7f5"
        />
        <Kpi
          label="Comprobantes por validar"
          value={String(pendingReceipts.length)}
          hint="Enviados por el estudiante al matricularse"
          accent="#0a1b42"
          iconBg="#e8edf5"
        />
        <Kpi
          label="Cuotas vencidas"
          value={`${overdueFees.length} cuotas`}
          hint="Siguen abiertas después de su fecha"
          accent="#b91c1c"
          iconBg="#fef2f2"
        />
        <Kpi
          label="Saldo por cobrar"
          value={money(totalSaldoPendiente)}
          hint={`De ${fees.length} cuotas del cronograma`}
          accent="#e06a3b"
          iconBg="#fdf2eb"
        />
      </div>

      <section style={{ marginBottom: '32px' }}>
        <div
          className="card"
          style={{
            background: '#ffffff',
            border: '1px solid #d7eae7',
            borderRadius: '14px',
            padding: '28px',
            boxShadow: '0 6px 20px rgba(10, 27, 66, 0.04)'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              borderBottom: '1px solid #e7f3f1',
              paddingBottom: '16px',
              marginBottom: '8px'
            }}
          >
            <div>
              <span className="eyebrow" style={{ margin: 0 }}>
                Validación web
              </span>
              <h2 style={{ margin: '4px 0 0', fontSize: '1.4rem', color: 'var(--navy)' }}>
                Comprobantes de matrícula
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '6px', background: '#f0f8f7', padding: '4px', borderRadius: '8px', border: '1px solid #d4eae6' }}>
              {[
                { id: 'Pendiente', label: 'Por validar' },
                { id: 'Aprobado', label: 'Aprobados' },
                { id: 'Rechazado', label: 'Rechazados' },
                { id: 'ALL', label: 'Todos' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReceiptFilter(tab.id)}
                  style={{
                    border: 'none',
                    background: receiptFilter === tab.id ? 'var(--primary)' : 'transparent',
                    color: receiptFilter === tab.id ? '#ffffff' : 'var(--navy-muted)',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '0.8rem',
                    fontWeight: receiptFilter === tab.id ? '700' : '600',
                    cursor: 'pointer'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <p style={{ color: 'var(--navy-muted)', fontSize: '0.9rem', marginTop: 0 }}>
            Al aprobar un voucher, el monto se acredita a la cuota de esa matrícula. Si el comprobante no coincide, recházalo e indica el motivo para que el estudiante lo vuelva a enviar.
          </p>
          <Receipts
            receipts={filteredReceipts}
            fees={fees}
            studentName={studentName}
            review={review}
          />
          {cycles.length === 0 && (
            <p className="empty">Aún no hay ciclos publicados para matricular.</p>
          )}
        </div>
      </section>

      <section style={{ marginBottom: '32px' }}>
        <FeeTable
          fees={fees}
          studentName={studentName}
          paid={paid}
          balance={balance}
          eyebrow="Cronograma de pensiones"
          title="Cuotas de las matrículas web"
        />
      </section>

      <section style={{ marginBottom: '40px' }}>
        <Payments
          payments={webPayments}
          fees={fees}
          students={students}
          eyebrow="Movimientos acreditados"
          title="Pagos recibidos por Yape y Plin"
          methods={[
            { id: 'ALL', label: 'Todos' },
            { id: 'Yape', label: 'Yape' },
            { id: 'Plin', label: 'Plin' }
          ]}
        />
      </section>
    </div>
  );
}

function Kpi({ label, value, hint, accent, iconBg }) {
  return (
    <div
      className="card"
      style={{
        background: '#ffffff',
        borderRadius: '12px',
        padding: '22px 24px',
        border: '1px solid #d7eae7',
        borderTop: `4px solid ${accent}`,
        boxShadow: '0 4px 16px rgba(10, 27, 66, 0.05)'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.78rem', color: '#53647f', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.5px' }}>
          {label}
        </span>
        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: iconBg, border: `3px solid ${accent}` }} />
      </div>
      <div style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0a1b42', margin: '10px 0 4px' }}>
        {value}
      </div>
      <span style={{ fontSize: '0.82rem', color: '#53647f' }}>{hint}</span>
    </div>
  );
}
