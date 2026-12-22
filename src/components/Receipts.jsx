import React from 'react';
import { money } from '../data/mockData';

export default function Receipts({ receipts, fees, studentName, review }) {
  const getBadgeStyle = (estado) => {
    const est = (estado || '').toLowerCase();
    if (est === 'aprobado') {
      return { background: '#e6f8f4', color: '#007470', border: '1px solid #a3e5da' };
    }
    if (est === 'rechazado') {
      return { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' };
    }
    return { background: '#fff8e6', color: '#b46b00', border: '1px solid #fde2a6' };
  };

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Estudiante</th>
            <th>Cuota</th>
            <th>Monto</th>
            <th>Comprobante</th>
            <th>Estado</th>
            {review && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {receipts.map((r) => {
            const f = fees.find((x) => x.id === r.fee);
            return (
              <tr key={r.id}>
                <td style={{ fontWeight: '700' }}>{studentName(f?.student)}</td>
                <td style={{ color: 'var(--navy-muted)', fontWeight: '600' }}>Cuota {f?.numero}</td>
                <td style={{ fontWeight: '700' }}>{money(r.monto)} · {r.metodo}</td>
                <td>
                  {r.imagen ? (
                    <a href={r.imagen} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'underline' }}>
                      {r.nombre}
                    </a>
                  ) : (
                    <span>{r.nombre} (ejemplo)</span>
                  )}
                </td>
                <td>
                  <span
                    className="badge"
                    style={{
                      ...getBadgeStyle(r.estado),
                      padding: '4px 12px',
                      borderRadius: '999px',
                      fontSize: '0.74rem',
                      fontWeight: '700'
                    }}
                  >
                    {r.estado}
                  </span>
                  {r.motivo && <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#b91c1c' }}>Motivo: {r.motivo}</p>}
                </td>
                {review && (
                  <td>
                    {r.estado === 'Pendiente' && (
                      <div className="actions">
                        <button
                          onClick={() => review(r, true)}
                          style={{ background: '#008c88', color: '#ffffff', borderColor: '#008c88' }}
                        >
                          Aprobar
                        </button>
                        <button
                          onClick={() => review(r, false)}
                          style={{ background: '#fef2f2', color: '#b91c1c', borderColor: '#fecaca' }}
                        >
                          Rechazar
                        </button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {!receipts.length && <p className="empty">No hay comprobantes registrados.</p>}
    </div>
  );
}
