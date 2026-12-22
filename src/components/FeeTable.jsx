import React, { useState } from 'react';
import { money } from '../data/mockData';

export default function FeeTable({
  fees = [],
  studentName,
  paid,
  balance,
  eyebrow = 'Bloque 2 · Control de Obligaciones',
  title = 'Estado de cuotas'
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, PENDING, PARTIAL, PAID

  const today = new Date().toLocaleDateString('en-CA');

  const filteredFees = fees.filter((f) => {
    const sName = studentName ? studentName(f.student) : 'Estudiante';
    const matchesQuery =
      sName.toLowerCase().includes(query.toLowerCase()) ||
      `cuota ${f.numero}`.toLowerCase().includes(query.toLowerCase());

    if (!matchesQuery) return false;

    const left = balance ? balance(f) : Number(f.monto);
    const isPaid = left === 0;
    const isPartial = left > 0 && paid && paid(f.id) > 0;
    const isPending = left > 0 && (!paid || paid(f.id) === 0);

    if (statusFilter === 'PAID') return isPaid;
    if (statusFilter === 'PARTIAL') return isPartial;
    if (statusFilter === 'PENDING') return isPending || isPartial;

    return true;
  });

  return (
    <div
      className="card"
      style={{
        background: '#ffffff',
        border: '1px solid #d7eae7',
        borderRadius: '14px',
        padding: '28px',
        boxShadow: '0 6px 20px rgba(10, 27, 66, 0.04)',
        marginBottom: '32px'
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

        {/* Filtros por pestaña de estado */}
        <div style={{ display: 'flex', gap: '6px', background: '#f0f8f7', padding: '4px', borderRadius: '8px', border: '1px solid #d4eae6' }}>
          {[
            { id: 'ALL', label: 'Todas' },
            { id: 'PENDING', label: 'Pendientes' },
            { id: 'PARTIAL', label: 'Parciales' },
            { id: 'PAID', label: 'Pagadas' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              style={{
                border: 'none',
                background: statusFilter === tab.id ? 'var(--primary)' : 'transparent',
                color: statusFilter === tab.id ? '#ffffff' : 'var(--navy-muted)',
                padding: '6px 14px',
                borderRadius: '6px',
                fontSize: '0.8rem',
                fontWeight: statusFilter === tab.id ? '700' : '600',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Barra de búsqueda */}
      <div style={{ marginBottom: '18px', maxWidth: '380px' }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por estudiante o cuota..."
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

      {/* Tabla de cuotas resaltada */}
      <div className="table-wrap" style={{ margin: 0 }}>
        <table>
          <thead>
            <tr>
              <th>Estudiante</th>
              <th>Cuota N°</th>
              <th>Vencimiento</th>
              <th>Monto total</th>
              <th>Pagado</th>
              <th>Saldo pendiente</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {filteredFees.map((f) => {
              const amountPaid = paid ? paid(f.id) : 0;
              const left = balance ? balance(f) : Number(f.monto);
              const isOverdue = left > 0 && f.vence && f.vence < today;

              let statusText = 'Pendiente';
              let badgeStyle = {
                background: '#fef2f2',
                color: '#b91c1c',
                border: '1px solid #fecaca'
              };

              if (left === 0) {
                statusText = 'Pagada';
                badgeStyle = {
                  background: '#e6f8f4',
                  color: '#007470',
                  border: '1px solid #a3e5da'
                };
              } else if (amountPaid > 0) {
                statusText = 'Parcial';
                badgeStyle = {
                  background: '#fff8e6',
                  color: '#b46b00',
                  border: '1px solid #fde2a6'
                };
              }

              return (
                <tr key={f.id}>
                  <td style={{ fontWeight: '700', color: 'var(--navy)' }}>
                    {studentName ? studentName(f.student) : `Estudiante #${f.student}`}
                  </td>
                  <td style={{ color: 'var(--navy-muted)', fontWeight: '600' }}>
                    Cuota {f.numero}
                  </td>
                  <td style={{ color: isOverdue ? '#b91c1c' : 'var(--navy-muted)', fontWeight: isOverdue ? '700' : 'normal' }}>
                    {f.vence || '—'}
                    {isOverdue && (
                      <span style={{ fontSize: '0.7rem', color: '#b91c1c', fontWeight: '800', marginLeft: '6px', background: '#fee2e2', padding: '2px 6px', borderRadius: '4px' }}>
                        Vencida
                      </span>
                    )}
                  </td>
                  <td style={{ fontWeight: '700', color: 'var(--navy)' }}>
                    {money(f.monto)}
                  </td>
                  <td style={{ color: '#007470', fontWeight: '700' }}>
                    {money(amountPaid)}
                  </td>
                  <td style={{ color: left > 0 ? '#b91c1c' : '#53647f', fontWeight: '800' }}>
                    {money(left)}
                  </td>
                  <td>
                    <span
                      style={{
                        ...badgeStyle,
                        fontSize: '0.74rem',
                        padding: '4px 12px',
                        borderRadius: '999px',
                        fontWeight: '700',
                        display: 'inline-block'
                      }}
                    >
                      {statusText}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredFees.length === 0 && (
          <div className="empty">
            No se encontraron cuotas para los filtros seleccionados.
          </div>
        )}
      </div>
    </div>
  );
}
