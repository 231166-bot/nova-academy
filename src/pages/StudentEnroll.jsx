import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { money, nextId } from '../data/mockData';
import { enrollmentsAPI } from '../services/api';

export default function StudentEnroll() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryCycle = searchParams.get('ciclo');

  const {
    user,
    students,
    cycles,
    fees,
    setFees,
    receipts,
    setReceipts
  } = useApp();

  // Identificar al estudiante autenticado
  const currentStudent = students.find((s) => {
    if (!user) return false;
    const uEmail = (user.email || '').toLowerCase().trim();
    const sEmail = (s.email || s.correo || '').toLowerCase().trim();
    const uName = (user.nombre || '').toLowerCase().trim();
    const sName = (s.nombre || '').toLowerCase().trim();

    if (user.id && (Number(s.usuario_id) === Number(user.id) || Number(s.id) === Number(user.id))) return true;
    if (uEmail && sEmail && (uEmail === sEmail || uEmail.split('@')[0] === sEmail.split('@')[0])) return true;
    if (uName && sName && (sName.includes(uName) || uName.includes(sName))) return true;
    return false;
  }) || (students.find(s => s.id === 1) || students[0]);

  // Ciclos en los que el estudiante ya está matriculado
  const myFees = fees.filter((f) => currentStudent && Number(f.student) === Number(currentStudent.id));
  const enrolledCycleIds = [...new Set(myFees.map((f) => f.cycle))];

  // Ciclo seleccionado inicialmente
  const defaultCycle = cycles.find((c) => String(c.id) === queryCycle || c.nombre.toLowerCase() === (queryCycle || '').toLowerCase()) || cycles[0];

  const [selectedCycleId, setSelectedCycleId] = useState(defaultCycle ? String(defaultCycle.id) : '');
  const [installmentCount, setInstallmentCount] = useState('2'); // 1, 2, 3 cuotas
  const [paymentOption, setPaymentOption]       = useState('first'); // 'first' (cuota 1) | 'full' (total)
  const [paymentMethod, setPaymentMethod]       = useState('Yape');
  const [voucherFile, setVoucherFile]           = useState(null);
  const [fileKey, setFileKey]                   = useState(0);
  const [submitting, setSubmitting]             = useState(false);

  const selectedCycle = cycles.find((c) => String(c.id) === String(selectedCycleId));
  const isEnrolledInSelected = selectedCycle && enrolledCycleIds.includes(selectedCycle.id);

  // Cálculo de cuotas simuladas
  const n = Math.max(1, Number(installmentCount) || 1);
  const totalCents = selectedCycle ? Math.round(Number(selectedCycle.costo || 0) * 100) : 0;
  const baseCents = Math.floor(totalCents / n);

  const simulatedFees = Array.from({ length: n }, (_, i) => {
    const today = new Date();
    const dueDate = new Date(today);
    dueDate.setMonth(today.getMonth() + i);
    const amount = (baseCents + (i === n - 1 ? totalCents - baseCents * n : 0)) / 100;

    return {
      numero: i + 1,
      monto: amount,
      vence: dueDate.toISOString().slice(0, 10)
    };
  });

  const amountToPayNow = paymentOption === 'full' || n === 1
    ? (selectedCycle ? Number(selectedCycle.costo) : 0)
    : (simulatedFees[0]?.monto || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedCycle) {
      alert('Por favor selecciona un ciclo académico.');
      return;
    }

    if (!currentStudent) {
      alert('No se pudo identificar tu cuenta de estudiante.');
      return;
    }

    if (isEnrolledInSelected) {
      alert(`Ya te encuentras matriculado en el ciclo "${selectedCycle.nombre}".`);
      return;
    }

    if (!voucherFile) {
      alert('Debes adjuntar la constancia o captura del pago (Yape/Plin) para validar tu matrícula.');
      return;
    }

    const confirmMsg = `¿Confirmas tu matrícula en el ciclo "${selectedCycle.nombre}" con pago de ${money(amountToPayNow)} mediante ${paymentMethod}?`;
    if (!confirm(confirmMsg)) return;

    setSubmitting(true);

    try {
      const studentId = Number(currentStudent.id);
      const cycleId = Number(selectedCycle.id);
      const todayStr = new Date().toISOString().slice(0, 10);

      // 1. Generar cuotas para el estudiante
      let nextFeeId = nextId(fees);
      const generatedFees = simulatedFees.map((f, idx) => ({
        id: nextFeeId + idx,
        student: studentId,
        cycle: cycleId,
        numero: f.numero,
        monto: f.monto,
        vence: f.vence
      }));

      const firstFeeId = generatedFees[0].id;

      // 2. Actualizar estado de cuotas
      setFees((prev) => [...prev, ...generatedFees]);

      // 3. Convertir imagen a base64 para que persista al recargar la página
      let imagePreview = '';
      try {
        imagePreview = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => resolve('');
          reader.readAsDataURL(voucherFile);
        });
      } catch {
        imagePreview = URL.createObjectURL(voucherFile);
      }

      // 4. Crear comprobante para la cuota pagada
      const newReceipt = {
        id: nextId(receipts || []),
        fee: firstFeeId,
        monto: amountToPayNow,
        metodo: paymentMethod,
        nombre: voucherFile.name,
        estado: 'Pendiente',
        motivo: '',
        imagen: imagePreview
      };

      setReceipts((prev) => [...prev, newReceipt]);

      // 5. Intentar sincronizar con el backend
      try {
        await enrollmentsAPI.create({
          estudiante_id: studentId,
          ciclo_id: cycleId,
          costo_total: Number(selectedCycle.costo),
          fecha_matricula: todayStr,
          observacion: `Matrícula propia web en ${n} cuota(s) · Pago inicial ${paymentMethod} ${money(amountToPayNow)}`
        });
      } catch (backendErr) {
        console.log('Matrícula guardada en almacenamiento local:', backendErr.message);
      }

      alert(`✓ ¡Felicidades, ${currentStudent.nombre}!\nTu matrícula en el ciclo "${selectedCycle.nombre}" ha sido registrada.\nTu comprobante por ${money(amountToPayNow)} fue enviado para validación administrativa.`);
      navigate('/estudiante/panel');

    } catch (err) {
      alert(`Ocurrió un error al procesar tu matrícula: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Encabezado */}
      <div style={{ marginBottom: '28px' }}>
        <span className="eyebrow">MATRÍCULA Y PAGO EN LÍNEA</span>
        <h1 style={{ margin: '0 0 8px 0', fontSize: '2rem', color: 'var(--navy)' }}>
          Matrícula Académica
        </h1>
        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--navy-muted)', lineHeight: '1.5' }}>
          Elige el ciclo en el que deseas prepararte, selecciona tu modalidad de pago y adjunta tu comprobante para validar tu inscripción.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* BLOQUE 1: SELECCIÓN DE CICLO */}
        <div
          className="card"
          style={{
            background: '#ffffff',
            borderRadius: '14px',
            border: '1px solid #d7eae7',
            padding: '24px',
            marginBottom: '24px',
            boxShadow: '0 4px 16px rgba(10, 27, 66, 0.04)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#008c88',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '0.9rem'
              }}
            >
              1
            </span>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--navy)' }}>
              Selecciona tu ciclo académico
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '16px'
            }}
          >
            {cycles.map((c) => {
              const isSelected = String(c.id) === String(selectedCycleId);
              const isEnrolled = enrolledCycleIds.includes(c.id);

              return (
                <div
                  key={c.id}
                  onClick={() => !isEnrolled && setSelectedCycleId(String(c.id))}
                  style={{
                    border: isSelected ? '2px solid #008c88' : '1px solid #d7eae7',
                    background: isSelected ? '#f0fdf9' : isEnrolled ? '#f8fafc' : '#ffffff',
                    borderRadius: '12px',
                    padding: '20px',
                    cursor: isEnrolled ? 'not-allowed' : 'pointer',
                    transition: 'all 0.15s ease',
                    position: 'relative',
                    opacity: isEnrolled ? 0.75 : 1
                  }}
                >
                  {isEnrolled && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        background: '#e6f7ec',
                        color: '#1e7e34',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '0.72rem',
                        fontWeight: '700'
                      }}
                    >
                      ✓ Ya matriculado
                    </span>
                  )}

                  <h3 style={{ margin: '0 0 6px 0', fontSize: '1.15rem', color: 'var(--navy)' }}>
                    {c.nombre}
                  </h3>
                  <p style={{ margin: '0 0 14px 0', fontSize: '0.85rem', color: 'var(--navy-muted)' }}>
                    {c.horario || 'Lunes a viernes'}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--navy-muted)' }}>Inversión:</span>
                    <strong style={{ fontSize: '1.3rem', color: '#008c88' }}>
                      {money(c.costo)}
                    </strong>
                  </div>

                  <div style={{ marginTop: '14px' }}>
                    <button
                      type="button"
                      disabled={isEnrolled}
                      style={{
                        width: '100%',
                        padding: '8px',
                        borderRadius: '6px',
                        border: 'none',
                        background: isSelected ? '#008c88' : isEnrolled ? '#e2e8f0' : '#f0f8f7',
                        color: isSelected ? '#ffffff' : isEnrolled ? '#64748b' : '#008c88',
                        fontWeight: '700',
                        fontSize: '0.85rem',
                        cursor: isEnrolled ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {isEnrolled ? 'Ya matriculado' : isSelected ? '✓ Seleccionado' : 'Elegir ciclo'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BLOQUE 2: MODALIDAD DE PAGO Y CUOTAS */}
        {selectedCycle && !isEnrolledInSelected && (
          <div
            className="card"
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #d7eae7',
              padding: '24px',
              marginBottom: '24px',
              boxShadow: '0 4px 16px rgba(10, 27, 66, 0.04)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: '#008c88',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '0.9rem'
                }}
              >
                2
              </span>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--navy)' }}>
                Plan de pago en cuotas
              </h2>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--navy-muted)', margin: '0 0 16px 0' }}>
              Puedes pagar al contado o fraccionar el costo de tu ciclo:
            </p>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {[
                { id: '1', label: '1 Cuota (Al contado)', desc: money(selectedCycle.costo) },
                { id: '2', label: '2 Cuotas mensuales', desc: `2 x ${money(Math.round(selectedCycle.costo / 2))}` },
                { id: '3', label: '3 Cuotas mensuales', desc: `3 x ${money(Math.round(selectedCycle.costo / 3))}` }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setInstallmentCount(opt.id)}
                  style={{
                    flex: '1 1 200px',
                    padding: '14px 18px',
                    borderRadius: '10px',
                    border: installmentCount === opt.id ? '2px solid #008c88' : '1px solid #d7eae7',
                    background: installmentCount === opt.id ? '#f0fdf9' : '#ffffff',
                    color: 'var(--navy)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{opt.label}</div>
                  <div style={{ fontSize: '0.85rem', color: '#008c88', fontWeight: '600', marginTop: '4px' }}>
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>

            {/* Cronograma simulado de cuotas */}
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--navy)', marginBottom: '8px' }}>
                Cronograma generado ({simulatedFees.length} cuota{simulatedFees.length === 1 ? '' : 's'}):
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {simulatedFees.map((f) => (
                  <div
                    key={f.numero}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      padding: '8px 14px',
                      borderRadius: '6px',
                      fontSize: '0.82rem'
                    }}
                  >
                    <strong>Cuota {f.numero}:</strong> {money(f.monto)}{' '}
                    <span style={{ color: 'var(--navy-muted)' }}>({f.numero === 1 ? 'Hoy al matricularte' : `Vence: ${f.vence}`})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BLOQUE 3: PAGO Y COMPROBANTE */}
        {selectedCycle && !isEnrolledInSelected && (
          <div
            className="card"
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #d7eae7',
              padding: '24px',
              marginBottom: '28px',
              boxShadow: '0 4px 16px rgba(10, 27, 66, 0.04)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: '#008c88',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '0.9rem'
                }}
              >
                3
              </span>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--navy)' }}>
                Realiza el pago y adjunta tu comprobante
              </h2>
            </div>

            {/* Datos para pagar por Yape / Plin */}
            <div
              style={{
                background: '#f0fdf9',
                border: '1px solid #a7f3d0',
                padding: '16px 20px',
                borderRadius: '10px',
                marginBottom: '20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px'
              }}
            >
              <div>
                <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#065f46', fontWeight: '700' }}>
                  CANALES DE PAGO OFICIALES
                </span>
                <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#065f46', marginTop: '2px' }}>
                  Yape / Plin: 987 654 321
                </div>
                <div style={{ fontSize: '0.85rem', color: '#047857' }}>
                  Titular: <strong>NOVA ACADEMY S.A.C.</strong>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.82rem', color: '#065f46' }}>Monto a transferir ahora:</span>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#007470' }}>
                  {money(amountToPayNow)}
                </div>
                <small style={{ color: '#047857' }}>
                  {paymentOption === 'full' || n === 1 ? 'Total del ciclo' : 'Pago de la Cuota 1'}
                </small>
              </div>
            </div>

            {/* Opciones de pago ahora */}
            {n > 1 && (
              <div style={{ marginBottom: '18px' }}>
                <label style={{ fontWeight: '600', fontSize: '0.88rem', display: 'block', marginBottom: '8px' }}>
                  ¿Cuánto estás pagando ahora?
                </label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="radio"
                      name="paymentOption"
                      checked={paymentOption === 'first'}
                      onChange={() => setPaymentOption('first')}
                    />
                    Solo Cuota 1 ({money(simulatedFees[0]?.monto || 0)})
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="radio"
                      name="paymentOption"
                      checked={paymentOption === 'full'}
                      onChange={() => setPaymentOption('full')}
                    />
                    Total del ciclo ({money(selectedCycle.costo)})
                  </label>
                </div>
              </div>
            )}

            <div className="form-grid">
              <label>
                Método de pago utilizado
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d4eae6' }}
                >
                  <option value="Yape">Yape</option>
                  <option value="Plin">Plin</option>
                </select>
              </label>

              <label>
                Captura / Voucher de transferencia (Requerido)
                <input
                  key={fileKey}
                  type="file"
                  required
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => setVoucherFile(e.target.files[0])}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #d4eae6' }}
                />
              </label>
            </div>

            {voucherFile && (
              <div style={{ marginTop: '12px', fontSize: '0.85rem', color: '#008c88', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>✓ Archivo cargado: <strong>{voucherFile.name}</strong></span>
              </div>
            )}
          </div>
        )}

        {/* BOTÓN DE CONFIRMACIÓN */}
        {selectedCycle && !isEnrolledInSelected && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', alignItems: 'center' }}>
            <button
              type="button"
              className="btn"
              onClick={() => navigate('/estudiante/panel')}
              style={{ background: '#f1f5f9', color: '#475569', borderColor: '#cbd5e1' }}
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="btn"
              style={{
                padding: '12px 28px',
                fontSize: '1rem',
                fontWeight: '700',
                background: '#008c88',
                color: '#ffffff',
                borderColor: '#008c88',
                boxShadow: '0 4px 12px rgba(0, 140, 136, 0.25)'
              }}
            >
              {submitting ? 'Registrando matrícula...' : `Completar matrícula y enviar pago (${money(amountToPayNow)})`}
            </button>
          </div>
        )}

        {isEnrolledInSelected && (
          <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '12px', textAlign: 'center', color: 'var(--navy-muted)' }}>
            <p style={{ margin: '0 0 12px 0', fontSize: '1.05rem', color: 'var(--navy)' }}>
              Ya tienes una matrícula activa en el ciclo <strong>{selectedCycle.nombre}</strong>.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => navigate('/estudiante/panel')}
            >
              Ir a Mi Panel para ver mis cuotas →
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

