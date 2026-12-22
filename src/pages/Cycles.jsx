import React, { useState } from 'react';
import { money } from '../data/mockData';
import { useApp } from '../context/AppContext';

export default function Cycles() {
  const { cycles, fees, addCycle, updateCycle, deleteCycle } = useApp();
  const [form, setForm] = useState({ nombre: '', costo: '', horario: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (!form.nombre.trim() || !form.horario.trim() || Number(form.costo) <= 0) {
      alert('Ingresa datos válidos para el ciclo.');
      return;
    }

    const cycleName = form.nombre.trim();
    if (editing) {
      if (!confirm(`¿Confirmas que deseas actualizar los datos del ciclo "${cycleName}"?`)) {
        return;
      }
    } else {
      if (!confirm(`¿Confirmas la creación del nuevo ciclo "${cycleName}" con costo S/ ${Number(form.costo).toFixed(2)}?`)) {
        return;
      }
    }

    setSaving(true);
    const data = {
      nombre: cycleName,
      costo: Number(form.costo),
      horario: form.horario.trim()
    };

    try {
      let ok = false;
      if (editing) {
        ok = await updateCycle(editing, data);
        if (ok) {
          alert(`✓ Ciclo "${cycleName}" actualizado con éxito.`);
        }
      } else {
        ok = await addCycle(data);
        if (ok) {
          alert(`✓ Ciclo "${cycleName}" creado con éxito.`);
        }
      }
      if (ok) reset();
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setEditing(null);
    setForm({ nombre: '', costo: '', horario: '' });
  }

  async function remove(c) {
    if (fees.some((f) => f.cycle === c.id)) {
      alert('No se puede eliminar un ciclo con inscripciones activas.');
      return;
    }

    if (confirm(`¿Estás seguro de eliminar el ciclo "${c.nombre}"? Esta acción no se puede deshacer.`)) {
      const ok = await deleteCycle(c.id);
      if (ok) {
        alert(`✓ Ciclo "${c.nombre}" eliminado con éxito.`);
      }
    }
  }

  return (
    <>
      <span className="eyebrow">OFERTA ACADÉMICA</span>
      <h1>Ciclos académicos</h1>
      <p>Organiza los ciclos y sus costos de referencia.</p>

      <form className="card form" onSubmit={save}>
        <h2>{editing ? 'Editar ciclo' : 'Nuevo ciclo'}</h2>

        <div className="form-grid">
          <label>
            Nombre
            <input
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Ciclo Ordinario"
            />
          </label>

          <label>
            Costo (S/)
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={form.costo}
              onChange={(e) => setForm({ ...form, costo: e.target.value })}
              placeholder="0.00"
            />
          </label>

          <label>
            Horario
            <input
              required
              value={form.horario}
              onChange={(e) => setForm({ ...form, horario: e.target.value })}
              placeholder="Ej. Lunes a viernes · Mañana"
            />
          </label>
        </div>

        <div className="actions">
          <button className="btn" disabled={saving}>
            {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear ciclo'}
          </button>
          {editing && (
            <button type="button" onClick={reset}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="cards">
        {cycles.map((c) => (
          <div className="card" key={c.id}>
            <span className="eyebrow">CICLO ACADÉMICO</span>
            <h3>{c.nombre}</h3>
            <p>{c.horario}</p>
            <strong>{money(c.costo)}</strong>
            <div className="actions cycle-actions">
              <button
                onClick={() => {
                  setEditing(c.id);
                  setForm({
                    nombre: c.nombre,
                    costo: c.costo,
                    horario: c.horario
                  });
                  window.scrollTo(0, 0);
                }}
              >
                Editar
              </button>
              <button onClick={() => remove(c)}>Eliminar</button>
            </div>
          </div>
        ))}
        {!cycles.length && (
          <p className="empty">No hay ciclos registrados.</p>
        )}
      </div>
    </>
  );
}
