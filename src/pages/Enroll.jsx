import React, { useState } from 'react';
import { money, nextId } from '../data/mockData';
import { enrollmentsAPI } from '../services/api';
import { useApp } from '../context/AppContext';

export default function Enroll({ students, cycles, fees, setFees }) {
  const { paid } = useApp();
  const [student, setStudent] = useState('');
  const [cycle, setCycle]     = useState('');
  const [date, setDate]       = useState('');
  const [count, setCount]     = useState('1');
  const [searchFilter, setSearchFilter] = useState('');

  function save(e) {
    e.preventDefault();
    const c = cycles.find((x) => x.id === Number(cycle));
    const st = students.find((x) => x.id === Number(student));

    if (!c || !st) {
      alert('Selecciona un estudiante y un ciclo válidos.');
      return;
    }

    if (fees.some((f) => f.student === Number(student) && f.cycle === c.id)) {
      alert(`El estudiante "${st.nombre}" ya tiene una inscripción activa en el ciclo "${c.nombre}".`);
      return;
    }

    const n = Number(count);
    if (!confirm(`¿Confirmas la inscripción de "${st.nombre}" en el ciclo "${c.nombre}" con costo total de ${money(c.costo)} en ${n} cuota(s)?`)) {
      return;
    }

    const cents = Math.round(c.costo * 100);
    const base = Math.floor(cents / n);

    const parts = Array.from({ length: n }, (_, i) => {
      const [y, m, d] = date.split('-').map(Number);
      const target = new Date(Date.UTC(y, m - 1 + i, 1));
      const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
      target.setUTCDate(Math.min(d, last));

      return {
        student: Number(student),
        cycle: c.id,
        numero: i + 1,
        monto: (base + (i === n - 1 ? cents - base * n : 0)) / 100,
        vence: target.toISOString().slice(0, 10)
      };
    });

    setFees((a) => {
      let id = nextId(a);
      return [...a, ...parts.map((p) => ({ ...p, id: id++ }))];
    });

    // Sincronizar con el backend si está conectado
    enrollmentsAPI.create({
      estudiante_id: Number(student),
      ciclo_id: c.id,
      costo_total: c.costo,
      fecha_matricula: date || new Date().toISOString().slice(0, 10),
      observacion: `Inscripción en ${n} cuota(s)`
    }).catch((err) => console.log('Matrícula guardada en memoria y storage local:', err.message));

    alert(`✓ Inscripción registrada exitosamente.\nSe han generado ${n} cuota(s) programada(s) para ${st.nombre}.`);
    setStudent('');
    setCycle('');
    setDate('');
    setCount('1');
  }

  const handleCancelEnrollment = (studentId, cycleId, stName, cyName) => {
    if (!confirm(`¿Estás seguro de anular la inscripción de "${stName}" en el ciclo "${cyName}"?\nSe eliminarán las cuotas pendientes asociadas.`)) {
      return;
    }
    setFees((prev) =>
      prev.filter(
        (f) => !(Number(f.student) === Number(studentId) && Number(f.cycle) === Number(cycleId))
      )
    );
    alert(`✓ Inscripción de ${stName} anulada correctamente.`);
  };

  // Agrupar las cuotas existentes por inscripción (estudiante + ciclo)
  const enrollmentsMap = new Map();

  fees.forEach((f) => {
    const key = `${f.student}-${f.cycle}`;
    if (!enrollmentsMap.has(key)) {
      enrollmentsMap.set(key, {
        studentId: f.student,
        cycleId: f.cycle,
        fees: []
      });
    }
    enrollmentsMap.get(key).fees.push(f);
  });

  const enrollmentsList = Array.from(enrollmentsMap.values())
    .map((item) => {
      const st = students.find((s) => Number(s.id) === Number(item.studentId));
      const cy = cycles.find((c) => Number(c.id) === Number(item.cycleId));
      const sortedFees = [...item.fees].sort((a, b) => (a.numero || 0) - (b.numero || 0));
      const totalCost = sortedFees.reduce((sum, f) => sum + Number(f.monto || 0), 0);
      const totalPaid = sortedFees.reduce((sum, f) => sum + (paid ? paid(f.id) : 0), 0);
      const totalBalance = Math.max(0, totalCost - totalPaid);

      return {
        key: `${item.studentId}-${item.cycleId}`,
        studentId: item.studentId,
        cycleId: item.cycleId,
        studentName: st?.nombre || `Estudiante #${item.studentId}`,
        studentDni: st?.dni || '',
        studentEmail: st?.correo || st?.email || '',
        cycleName: cy?.nombre || `Ciclo #${item.cycleId}`,
        feeCount: sortedFees.length,
        fees: sortedFees,
        totalCost,
        totalPaid,
        totalBalance,
        firstDueDate: sortedFees[0]?.vence || '—'
      };
    })
    .filter((enr) => {
      if (!searchFilter.trim()) return true;
      const q = searchFilter.toLowerCase();
      return (
        enr.studentName.toLowerCase().includes(q) ||
        enr.cycleName.toLowerCase().includes(q) ||
        enr.studentDni.includes(q)
      );
    });

  return (
    <>
      <span className="eyebrow">MATRÍCULAS Y CUOTAS</span>
      <h1>Inscripciones</h1>
      <p>Inscribir a un estudiante genera automáticamente las cuotas programadas del ciclo seleccionado.</p>

      <form className="card form" onSubmit={save}>
        <h2>Nueva inscripción académica</h2>

        <div className="form-grid">
          <label>
            Estudiante
            <select required value={student} onChange={(e) => setStudent(e.target.value)}>
              <option value="">Seleccionar estudiante</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre} {s.dni ? `· DNI: ${s.dni}` : ''}
                </option>
              ))}
            </select>
          </label>

          <label>
            Ciclo académico
            <select required value={cycle} onChange={(e) => setCycle(e.target.value)}>
              <option value="">Seleccionar ciclo</option>
              {cycles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} · {money(c.costo)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Número de cuotas
            <input
              type="number"
              min="1"
              max="12"
              required
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
          </label>

          <label>
            Primer vencimiento
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>

        <button className="btn">Crear inscripción</button>
      </form>

      {/* TABLA INFERIOR: INSCRIPCIONES CREADAS */}
      <div
        className="card"
        style={{
          marginTop: '32px',
          background: '#ffffff',
          border: '1px solid #d7eae7',
          borderRadius: '14px',
          padding: '24px 28px',
          boxShadow: '0 4px 16px rgba(10, 27, 66, 0.04)'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            borderBottom: '1px solid #e7f3f1',
            paddingBottom: '14px',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div>
            <span className="eyebrow" style={{ margin: 0 }}>REGISTRO ACADÉMICO</span>
            <h2 style={{ margin: '4px 0 0', fontSize: '1.35rem', color: 'var(--navy)' }}>
              Inscripciones y matrículas registradas
            </h2>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Buscar por estudiante o ciclo..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: '1px solid #d4eae6',
                fontSize: '0.85rem',
                minWidth: '240px'
              }}
            />
            <span
              style={{
                fontSize: '0.8rem',
                fontWeight: '700',
                background: '#e6f7ec',
                color: '#1e7e34',
                padding: '5px 12px',
                borderRadius: '20px',
                border: '1px solid #c3e6cb'
              }}
            >
              {enrollmentsList.length} inscripción{enrollmentsList.length === 1 ? '' : 'es'}
            </span>
          </div>
        </div>

        <div className="table-wrap" style={{ margin: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Ciclo Académico</th>
                <th>Costo Total</th>
                <th>Cuotas Programadas</th>
                <th>Saldo Pendiente</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {enrollmentsList.map((enr) => {
                const isPaid = enr.totalBalance === 0;
                const isPartial = enr.totalBalance > 0 && enr.totalPaid > 0;

                const badgeStyle = isPaid
                  ? { background: '#e6f8f4', color: '#007470', border: '1px solid #a3e5da' }
                  : isPartial
                  ? { background: '#fff8e6', color: '#b46b00', border: '1px solid #fde2a6' }
                  : { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' };

                const badgeLabel = isPaid ? 'Completado' : isPartial ? 'Pago parcial' : 'Pendiente';

                return (
                  <tr key={enr.key}>
                    <td>
                      <div style={{ fontWeight: '700', color: 'var(--navy)' }}>{enr.studentName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--navy-muted)' }}>
                        {enr.studentDni ? `DNI: ${enr.studentDni}` : ''}
                        {enr.studentDni && enr.studentEmail ? ' · ' : ''}
                        {enr.studentEmail}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontWeight: '600', color: 'var(--navy)' }}>{enr.cycleName}</span>
                    </td>
                    <td style={{ fontWeight: '700', color: 'var(--navy)' }}>
                      {money(enr.totalCost)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontWeight: '600', fontSize: '0.85rem' }}>
                          {enr.feeCount} cuota{enr.feeCount === 1 ? '' : 's'}
                        </span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {enr.fees.map((f) => (
                            <span
                              key={f.id}
                              style={{
                                fontSize: '0.72rem',
                                background: '#f0f8f7',
                                color: '#007470',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                border: '1px solid #d4eae6'
                              }}
                            >
                              C{f.numero}: {money(f.monto)} ({f.vence || '—'})
                            </span>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '700', color: enr.totalBalance > 0 ? '#b91c1c' : '#007470' }}>
                        {money(enr.totalBalance)}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--navy-muted)' }}>
                        Pagado: {money(enr.totalPaid)}
                      </div>
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          ...badgeStyle,
                          padding: '4px 10px',
                          borderRadius: '999px',
                          fontSize: '0.74rem',
                          fontWeight: '700'
                        }}
                      >
                        {badgeLabel}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleCancelEnrollment(enr.studentId, enr.cycleId, enr.studentName, enr.cycleName)}
                        style={{
                          background: '#fff1f2',
                          color: '#e11d48',
                          border: '1px solid #fecdd3',
                          padding: '5px 10px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                        title="Anular inscripción y retirar cuotas"
                      >
                        Anular
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {enrollmentsList.length === 0 && (
            <p style={{ textAlign: 'center', padding: '32px', color: 'var(--navy-muted)', margin: 0 }}>
              No hay inscripciones registradas.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
