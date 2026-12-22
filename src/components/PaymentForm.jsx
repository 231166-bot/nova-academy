import React, { useState } from 'react';
import { money } from '../data/mockData';

export default function PaymentForm({
  fees,
  balance,
  feeLabel,
  addPayment,
  students = []
}) {
  const [fee, setFee] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Efectivo');
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Cuotas pendientes (saldo > 0)
  const pendingFees = fees.filter((f) => balance(f) > 0);

  // Cuota seleccionada actualmente
  const selectedFee = fees.find((f) => f.id === Number(fee));
  const selectedBalance = selectedFee ? balance(selectedFee) : 0;
  const selectedStudent = selectedFee
    ? students.find((s) => s.id === selectedFee.student)?.nombre || 'Estudiante'
    : '';

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    if (!fee) {
      setErrorMessage('Por favor selecciona una cuota.');
      return;
    }

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setErrorMessage('Ingresa un monto válido mayor que cero.');
      return;
    }

    if (numAmount > selectedBalance) {
      setErrorMessage(`El monto no puede superar el saldo pendiente (${money(selectedBalance)}).`);
      return;
    }

    if (!confirm(`¿Confirmas el registro del pago de ${money(numAmount)} (${method}) para ${selectedStudent}?`)) {
      return;
    }

    setSaving(true);
    try {
      const success = await addPayment(fee, amount, method);
      if (success) {
        alert(`✓ Pago de ${money(numAmount)} registrado correctamente mediante ${method}.`);
        setSuccessMessage(`✓ Pago de ${money(numAmount)} registrado correctamente mediante ${method}.`);
        setFee('');
        setAmount('');
        setMethod('Efectivo');
        setTimeout(() => setSuccessMessage(''), 5000);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error al procesar el pago.');
    } finally {
      setSaving(false);
    }
  }

  const fillFullBalance = () => {
    if (selectedFee) {
      setAmount(selectedBalance.toString());
      setErrorMessage('');
    }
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
        marginBottom: '32px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', borderBottom: '1px solid #e7f3f1', paddingBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <span className="eyebrow" style={{ margin: 0 }}>
            Bloque 1 · Transacción Financiera
          </span>
          <h2 style={{ margin: '4px 0 0', fontSize: '1.4rem', color: 'var(--navy)' }}>
            Registrar nuevo pago
          </h2>
        </div>
        <span
          style={{
            fontSize: '0.75rem',
            background: '#e6f7f5',
            color: '#007470',
            padding: '5px 12px',
            borderRadius: '20px',
            fontWeight: '700',
            border: '1px solid #bceae3'
          }}
        >
          {pendingFees.length} cuotas con saldo pendiente
        </span>
      </div>

      <p style={{ color: 'var(--navy-muted)', fontSize: '0.9rem', marginTop: 0, marginBottom: '22px' }}>
        Selecciona la cuota del estudiante, confirma el saldo pendiente y elige el método de pago para asentar la operación en el sistema.
      </p>

      {successMessage && (
        <div
          style={{
            background: '#e6f8f4',
            color: '#007470',
            border: '1px solid #a3e5da',
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '0.9rem',
            marginBottom: '20px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <span>✦</span> {successMessage}
        </div>
      )}

      {errorMessage && (
        <div
          style={{
            background: '#fef2f2',
            color: '#b91c1c',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '12px 16px',
            fontSize: '0.9rem',
            marginBottom: '20px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '20px',
            marginBottom: '22px'
          }}
        >
          {/* Campo Cuota */}
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 'bold', color: '#481528', marginBottom: '8px' }}>
              Seleccionar cuota pendiente *
            </label>
            <select
              required
              value={fee}
              onChange={(e) => {
                setFee(e.target.value);
                setAmount('');
                setErrorMessage('');
              }}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '8px',
                border: '1px solid #dcd2cc',
                fontSize: '0.92rem',
                color: '#302229',
                background: '#ffffff',
                boxSizing: 'border-box'
              }}
            >
              <option value="">-- Elige una cuota para cobrar --</option>
              {pendingFees.map((f) => (
                <option key={f.id} value={f.id}>
                  {feeLabel ? feeLabel(f) : `Cuota ${f.numero} · Saldo ${money(balance(f))}`}
                </option>
              ))}
            </select>
          </div>

          {/* Campo Monto */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#481528' }}>
                Monto a cobrar (S/) *
              </label>
              {selectedFee && selectedBalance > 0 && (
                <button
                  type="button"
                  onClick={fillFullBalance}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#6d2039',
                    fontSize: '0.75rem',
                    textDecoration: 'underline',
                    fontWeight: 'bold',
                    padding: 0,
                    cursor: 'pointer'
                  }}
                >
                  Cobrar todo ({money(selectedBalance)})
                </button>
              )}
            </div>
            <input
              required
              type="number"
              min="0.01"
              max={selectedBalance > 0 ? selectedBalance : undefined}
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={selectedBalance > 0 ? `Máx: ${selectedBalance.toFixed(2)}` : '0.00'}
              disabled={!fee}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '8px',
                border: '1px solid #dcd2cc',
                fontSize: '0.92rem',
                color: '#302229',
                background: !fee ? '#f7f4f2' : '#ffffff',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Campo Método de Pago */}
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 'bold', color: '#481528', marginBottom: '8px' }}>
              Método de pago *
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {[
                { id: 'Efectivo', label: 'Efectivo', icon: '💵', color: '#2e7d32' },
                { id: 'Yape', label: 'Yape', icon: '🟣', color: '#6a1b9a' },
                { id: 'Plin', label: 'Plin', icon: '🔵', color: '#0277bd' }
              ].map((m) => {
                const isSelected = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    style={{
                      padding: '10px 8px',
                      borderRadius: '8px',
                      border: isSelected ? '2px solid #6d2039' : '1px solid #ded6d2',
                      background: isSelected ? '#fbf4f6' : '#ffffff',
                      color: isSelected ? '#481528' : '#68595c',
                      fontWeight: isSelected ? 'bold' : 'normal',
                      fontSize: '0.82rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span style={{ fontSize: '1.1rem' }}>{m.icon}</span>
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tarjeta resumen de la cuota seleccionada */}
        {selectedFee && (
          <div
            style={{
              background: '#f2fbf9',
              border: '1px solid #d0ebe7',
              borderRadius: '10px',
              padding: '16px 20px',
              marginBottom: '22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px'
            }}
          >
            <div>
              <span style={{ fontSize: '0.75rem', color: '#53647f', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 'bold' }}>
                Estudiante seleccionado
              </span>
              <div style={{ fontSize: '1.05rem', fontWeight: 'bold', color: 'var(--navy)', marginTop: '2px' }}>
                {selectedStudent}
              </div>
              <span style={{ fontSize: '0.8rem', color: '#53647f' }}>
                Cuota N° {selectedFee.numero} · Vence: {selectedFee.vence || '—'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.72rem', color: '#53647f', textTransform: 'uppercase' }}>Monto total</span>
                <div style={{ fontSize: '0.95rem', color: 'var(--navy)', fontWeight: '700' }}>
                  {money(selectedFee.monto)}
                </div>
              </div>
              <div style={{ textAlign: 'right', borderLeft: '1px solid #c2e2dd', paddingLeft: '16px' }}>
                <span style={{ fontSize: '0.72rem', color: '#007470', textTransform: 'uppercase', fontWeight: 'bold' }}>
                  Saldo pendiente
                </span>
                <div style={{ fontSize: '1.25rem', color: '#008c88', fontWeight: '800' }}>
                  {money(selectedBalance)}
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', alignItems: 'center' }}>
          <button
            type="submit"
            className="btn"
            disabled={saving || !fee}
            style={{
              padding: '12px 28px',
              fontSize: '0.95rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: !fee ? '#cbd5e1' : 'var(--primary)',
              borderColor: !fee ? '#cbd5e1' : 'var(--primary)',
              cursor: !fee ? 'not-allowed' : 'pointer'
            }}
          >
            {saving ? 'Registrando en servidor...' : 'Registrar pago ahora →'}
          </button>
        </div>
      </form>
    </div>
  );
}
