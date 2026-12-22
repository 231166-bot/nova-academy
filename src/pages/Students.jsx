import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Students() {
  const { students, fees, addStudent, updateStudent, deleteStudent } = useApp();
  const [form, setForm] = useState({ nombre: '', dni: '', correo: '' });
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    const name = form.nombre.trim();
    const email = form.correo.trim();
    const dni = form.dni.trim();

    if (!name) {
      alert('Ingresa un nombre válido.');
      return;
    }

    if (students.some((s) => s.dni === dni && s.id !== editing)) {
      alert('El DNI ya está registrado.');
      return;
    }

    if (editing) {
      if (!confirm(`¿Confirmas que deseas actualizar los datos de "${name}"?`)) {
        return;
      }
    } else {
      if (!confirm(`¿Confirmas registrar al estudiante "${name}" con DNI ${dni}?`)) {
        return;
      }
    }

    setSaving(true);
    const data = { nombre: name, dni, correo: email };

    try {
      let ok = false;
      if (editing) {
        ok = await updateStudent(editing, data);
        if (ok) {
          alert(`✓ Estudiante "${name}" actualizado con éxito.`);
        }
      } else {
        ok = await addStudent(data);
        if (ok) {
          alert(`✓ Estudiante "${name}" registrado con éxito.`);
        }
      }
      if (ok) reset();
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setForm({ nombre: '', dni: '', correo: '' });
    setEditing(null);
  }

  async function remove(s) {
    if (s.id === 1 || fees.some((f) => f.student === s.id)) {
      alert('El estudiante de demostración o con inscripciones no puede eliminarse.');
      return;
    }

    if (confirm(`¿Estás seguro de eliminar a "${s.nombre}" del sistema? Esta acción no se puede deshacer.`)) {
      const ok = await deleteStudent(s.id);
      if (ok) {
        alert(`✓ Estudiante "${s.nombre}" eliminado con éxito.`);
      }
    }
  }

  const found = students.filter((s) =>
    `${s.nombre} ${s.dni} ${s.correo}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <span className="eyebrow">GESTIÓN ACADÉMICA</span>
      <h1>Estudiantes</h1>
      <p>Administra los datos de tus estudiantes matriculados.</p>

      <form className="form card" onSubmit={save}>
        <h2>{editing ? 'Editar estudiante' : 'Registrar estudiante'}</h2>

        <div className="form-grid">
          <label>
            Nombre completo
            <input
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Juan Pérez"
            />
          </label>

          <label>
            DNI
            <input
              required
              pattern="[0-9]{8}"
              title="Ingresa 8 dígitos"
              value={form.dni}
              onChange={(e) => setForm({ ...form, dni: e.target.value })}
              placeholder="8 dígitos"
            />
          </label>

          <label>
            Correo
            <input
              required
              type="email"
              value={form.correo}
              onChange={(e) => setForm({ ...form, correo: e.target.value })}
              placeholder="correo@ejemplo.com"
            />
          </label>
        </div>

        <div className="actions">
          <button className="btn" disabled={saving}>
            {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Registrar estudiante'}
          </button>
          {editing && (
            <button type="button" onClick={reset}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <label className="search">
        Buscar por nombre, DNI o correo
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar estudiante..."
        />
      </label>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>DNI</th>
              <th>Correo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {found.map((s) => (
              <tr key={s.id}>
                <td>{s.nombre}</td>
                <td>{s.dni || '—'}</td>
                <td>{s.correo}</td>
                <td>
                  <div className="actions">
                    <button
                      onClick={() => {
                        setEditing(s.id);
                        setForm({
                          nombre: s.nombre,
                          dni: s.dni || '',
                          correo: s.correo
                        });
                        window.scrollTo(0, 0);
                      }}
                    >
                      Editar
                    </button>
                    <button onClick={() => remove(s)}>Eliminar</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!found.length && (
          <p className="empty">No se encontraron estudiantes registrados.</p>
        )}
      </div>
    </>
  );
}
