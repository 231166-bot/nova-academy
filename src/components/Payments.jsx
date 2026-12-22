import React, { useState } from 'react';
import { money } from '../data/mockData';

export default function Payments({
  payments = [],
  fees = [],
  students = [],
  eyebrow = 'Bloque 3 · Auditoría y Registro',
  title = 'Historial de pagos',
  methods
}) {
  const methodTabs = methods || [
    { id: 'ALL', label: 'Todos' },
    { id: 'Efectivo', label: 'Efectivo' },
    { id: 'Yape', label: 'Yape' },
    { id: 'Plin', label: 'Plin' }
  ];
  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL'); // ALL, Efectivo, Yape, Plin

  const filteredPayments = [...payments].reverse().filter((p) => {
    const fee = fees.find((f) => f.id === p.fee);
    const student = students.find(
      (s) => s.id === fee?.student || s.nombre === p.student
    );
    const sName = student?.nombre || p.student || '';
    const dateStr = p.fecha || p.date || '';

    const matchesQuery =
      sName.toLowerCase().includes(query.toLowerCase()) ||
      dateStr.includes(query);

    const pMethod = p.metodo || p.method || '';
    const matchesMethod =
      methodFilter === 'ALL' || pMethod.toLowerCase() === methodFilter.toLowerCase();

    return matchesQuery && matchesMethod;
  });

  const getMethodBadge = (m = '') => {
    const methodStr = m.toLowerCase();
    if (methodStr.includes('yape')) {
      return {
        label: 'Yape',
        bg: '#f3e8fa',
        color: '#6a1b9a',
        border: '#e1bee7',
        dot: '#8e24aa'
      };
    }
    if (methodStr.includes('plin')) {
      return {
        label: 'Plin',
        bg: '#e1f5fe',
        color: '#0277bd',
        border: '#b3e5fc',
        dot: '#0288d1'
      };
    }
    return {
      label: 'Efectivo',
      bg: '#e8f5e9',
      color: '#2e7d32',
      border: '#c8e6c9',
      dot: '#43a047'
    };
  };

  return (
    <div
      className="card"
      style={{
        background: '#ffffff',
        border: '1px solid #d7eae7',
        borderRadius: '14px',
        padding: '28px',
        boxShadow: '0 6px 20px rgba(10, 27, 66, 0.04)',
        marginBottom: '20px'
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
          marginBottom: '20px'
        }}
      >
        <div>
          <span className="eyebrow" style={{ margin: 0 }}>
            {eyebrow}
          </span>
          <h2 style={{ margin: '4px 0 0', fontSize: '1.4rem', color: 'var(--navy)' }}>
            {title}
          </h2>
        </div>

        {/* Filtro por método de pago */}
        <div style={{ display: 'flex', gap: '6px', background: '#f0f8f7', padding: '4px', borderRadius: '8px', border: '1px solid #d4eae6' }}>
          {methodTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMethodFilter(tab.id)}
              style={{
                border: 'none',
                background: methodFilter === tab.id ? 'var(--primary)' : 'transparent',
                color: methodFilter === tab.id ? '#ffffff' : 'var(--navy-muted)',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: methodFilter === tab.id ? '700' : '600',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Buscador */}
      <div style={{ marginBottom: '18px', maxWidth: '380px' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por estudiante o fecha (AAAA-MM-DD)..."
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: '8px',
            border: '1.5px solid #d4eae6',
            fontSize: '0.88rem',
            background: '#ffffff',
            color: 'var(--navy)'
          }}
        />
      </div>

      {/* Tabla de Historial resaltada */}
      <div className="table-wrap" style={{ margin: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Estudiante</th>
              <th>Cuota asociada</th>
              <th>Fecha</th>
              <th>Método</th>
              <th>Monto pagado</th>
              <th>Estado del pago</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map((p) => {
              const fee = fees.find((f) => f.id === p.fee);
              const student = students.find(
                (s) => s.id === fee?.student || s.nombre === p.student
              );
              const studentDisplayName = student?.nombre || p.student || '—';
              const cuotaLabel = fee ? `Cuota ${fee.numero}` : p.fee ? `Cuota ${p.fee}` : 'Pago general';

              const methodInfo = getMethodBadge(p.metodo || p.method || 'Efectivo');
              const statusStr = p.estado || p.status || 'Aprobado';
              const isApproved = statusStr.toLowerCase() === 'aprobado';

              return (
                <tr key={p.id}>
                  <td style={{ fontWeight: '700', color: 'var(--navy)' }}>
                    {studentDisplayName}
                  </td>
                  <td style={{ color: 'var(--navy-muted)', fontWeight: '600' }}>
                    {cuotaLabel}
                  </td>
                  <td style={{ color: 'var(--navy-muted)' }}>
                    {p.fecha || p.date || '—'}
                  </td>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.74rem',
                        fontWeight: '700',
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: methodInfo.bg,
                        color: methodInfo.color,
                        border: `1px solid ${methodInfo.border}`
                      }}
                    >
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: methodInfo.dot }} />
                      <span>{p.metodo || p.method || methodInfo.label}</span>
                    </span>
                  </td>
                  <td style={{ fontWeight: '800', color: '#007470', fontSize: '0.95rem' }}>
                    {money(p.monto ?? p.amount)}
                  </td>
                  <td>
                    <span
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: '700',
                        padding: '4px 12px',
                        borderRadius: '999px',
                        display: 'inline-block',
                        background: isApproved ? '#e6f8f4' : '#fff8e6',
                        color: isApproved ? '#007470' : '#b46b00',
                        border: `1px solid ${isApproved ? '#a3e5da' : '#fde2a6'}`
                      }}
                    >
                      {isApproved ? 'Aprobado' : 'Pendiente'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredPayments.length === 0 && (
          <div className="empty">
            No se encontraron transacciones registradas.
          </div>
        )}
      </div>

      {filteredPayments.length > 0 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '16px',
            fontSize: '0.85rem',
            color: 'var(--navy-muted)',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <span>Mostrando <strong>{filteredPayments.length}</strong> operaciones registradas</span>
          <span>
            Total en lista:{' '}
            <strong style={{ color: 'var(--navy)' }}>
              {money(
                filteredPayments.reduce(
                  (sum, p) => sum + Number(p.monto ?? p.amount ?? 0),
                  0
                )
              )}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
