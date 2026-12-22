import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { money, nextId } from '../data/mockData';

export default function ReceiptForm({ fees, balance, feeLabel, setReceipts }) {
  const [fee, setFee]       = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Yape');
  const [file, setFile]     = useState(null);
  const [key, setKey]       = useState(0);

  function save(e) {
    e.preventDefault();
    const f = fees.find((x) => x.id === Number(fee));
    const numAmount = Number(amount);

    if (!f || numAmount <= 0 || numAmount > balance(f)) {
      alert(`El monto debe ser mayor que cero y no superar el saldo pendiente (${f ? money(balance(f)) : 'S/ 0.00'}).`);
      return;
    }

    if (!file) {
      alert('Debes adjuntar la imagen o captura de tu comprobante de pago.');
      return;
    }

    if (!confirm(`¿Confirmas el envío del comprobante de pago por ${money(numAmount)} (${method}) para su revisión administrativa?`)) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const imageData = reader.result;

      setReceipts((a) => [
        ...a,
        {
          id: nextId(a),
          fee: f.id,
          monto: numAmount,
          metodo: method,
          nombre: file.name,
          estado: 'Pendiente',
          motivo: '',
          imagen: imageData
        }
      ]);

      setFee('');
      setAmount('');
      setFile(null);
      setKey((k) => k + 1);

      alert(`✓ Comprobante de ${money(numAmount)} enviado exitosamente.\nQuedará en estado "Pendiente" hasta que la administración confirme la acreditación.`);
    };

    reader.onerror = () => {
      alert('Error al leer el archivo de comprobante.');
    };

    reader.readAsDataURL(file);
  }

  const pendingFees = fees.filter((f) => balance(f) > 0);

  return (
    <form className="card form" onSubmit={save}>
      <h2>Enviar comprobante de pago</h2>
      <p>Adjunta la constancia de tu transferencia o pago móvil para validar tus cuotas.</p>

      {pendingFees.length === 0 && (
        <div style={{ background: '#f0fdf9', border: '1px solid #a7f3d0', padding: '14px 18px', borderRadius: '10px', marginBottom: '18px', color: '#065f46', fontSize: '0.92rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            ℹ️ <strong>No tienes cuotas pendientes asignadas.</strong> Elige el ciclo en el que deseas estudiar y realiza tu matrícula con tu comprobante.
          </div>
          <Link
            to="/estudiante/matricula"
            className="btn"
            style={{
              background: '#008c88',
              color: '#ffffff',
              borderColor: '#008c88',
              fontSize: '0.85rem',
              padding: '8px 16px',
              textDecoration: 'none',
              fontWeight: '700',
              borderRadius: '6px'
            }}
          >
            Matricularme en un ciclo →
          </Link>
        </div>
      )}

      <div className="form-grid">
        <label>
          Cuota a pagar
          <select required value={fee} onChange={(e) => setFee(e.target.value)} disabled={pendingFees.length === 0}>
            <option value="">
              {pendingFees.length === 0 ? 'Sin cuotas pendientes por pagar' : 'Seleccionar cuota pendiente'}
            </option>
            {pendingFees.map((f) => (
              <option key={f.id} value={f.id}>
                {feeLabel(f)}
              </option>
            ))}
          </select>
        </label>

        <label>
          Monto (S/)
          <input
            type="number"
            required
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
          />
        </label>

        <label>
          Método de pago
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="Yape">Yape</option>
            <option value="Plin">Plin</option>
          </select>
        </label>

        <label>
          Captura / Comprobante
          <input
            key={key}
            required
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </label>
      </div>

      <button className="btn">Enviar para revisión</button>
    </form>
  );
}
