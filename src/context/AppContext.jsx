import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react';

import {
  initialStudents,
  initialCycles,
  initialFees,
  initialPayments,
  initialReceipts,
  money,
  nextId
} from '../data/mockData';

import {
  healthAPI,
  authAPI,
  studentsAPI,
  cyclesAPI,
  paymentsAPI,
  enrollmentsAPI,
  setToken,
  removeToken,
  getToken
} from '../services/api';

export const AppContext = createContext();

export function AppProvider({ children }) {

  // ==========================================
  // ESTADOS PRINCIPALES
  // ==========================================

  const [students, setStudents] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  // Pagos, cuotas y comprobantes con persistencia en localStorage
  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('nova_payments');
      return saved ? JSON.parse(saved) : initialPayments;
    } catch {
      return initialPayments;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('nova_payments', JSON.stringify(payments));
    } catch (e) {
      console.error('Error al guardar pagos:', e);
    }
  }, [payments]);

  // Cuotas y comprobantes con persistencia en localStorage
  const [fees, setFees] = useState(() => {
    try {
      const saved = localStorage.getItem('nova_fees');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasStudent1 = parsed.some(f => Number(f.student) === 1);
          if (!hasStudent1) {
            return [...parsed, ...initialFees.filter(f => Number(f.student) === 1)];
          }
          return parsed;
        }
      }
      return initialFees;
    } catch {
      return initialFees;
    }
  });

  const [receipts, setReceipts] = useState(() => {
    try {
      const saved = localStorage.getItem('nova_receipts');
      return saved ? JSON.parse(saved) : initialReceipts;
    } catch {
      return initialReceipts;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('nova_fees', JSON.stringify(fees));
    } catch (e) {
      console.error('Error al guardar cuotas:', e);
    }
  }, [fees]);

  useEffect(() => {
    try {
      localStorage.setItem('nova_receipts', JSON.stringify(receipts));
    } catch (e) {
      console.error('Error al guardar comprobantes:', e);
    }
  }, [receipts]);

  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);
  const [apiError, setApiError] = useState(null);

  // ==========================================
  // SESIÓN DEL USUARIO
  // ==========================================

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nova_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('nova_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('nova_user');
      }
    } catch (error) {
      console.error('Error al guardar sesión:', error);
    }
  }, [user]);

  // ==========================================
  // LOGIN con JWT
  // ==========================================

  const login = async (email, password) => {
    try {
      const res = await authAPI.login({ email, password });
      setToken(res.token);
      const userRole = res.user.rol || res.user.role;
      const userData = { ...res.user, role: userRole, rol: userRole };
      setUser(userData);
      return { ok: true, user: userData };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const register = async ({ nombre, email, password, dni, telefono }) => {
    try {
      const res = await authAPI.register({ nombre, email, password, dni, telefono });
      if (res.token) {
        setToken(res.token);
      }
      const userRole = res.user?.rol || res.user?.role || 'estudiante';
      const userData = { ...res.user, role: userRole, rol: userRole };
      setUser(userData);
      return { ok: true, user: userData };
    } catch (err) {
      return { ok: false, message: err.message || 'No se pudo completar el registro' };
    }
  };

  useEffect(() => {
    document.title = user
      ? `Nova Academy | ${user.role === 'admin' ? 'Administración' : 'Estudiante'}`
      : 'Nova Academy';
  }, [user]);

  // ==========================================
  // MAPEO DE DATOS
  // ==========================================

  const mapStudent = (s) => ({
    ...s,
    id: s.id,
    nombre: s.nombre || s.name || '',
    correo: s.email || s.correo || '',
    telefono: s.telefono || s.phone || '',
    dni: s.dni || '',
    ciclo: s.ciclo_nombre || s.cycle || s.ciclo || '',
    estado: s.estado || s.status || 'Activo'
  });

  const mapCycle = (c) => ({
    ...c,
    id: c.id,
    nombre: c.nombre || c.name || '',
    costo: Number(c.precio ?? c.price ?? c.costo ?? 0),
    horario: c.horario || 'Lunes a viernes',
    estado: c.estado || c.status || 'Activo'
  });

  const mapPayment = (p) => ({
    ...p,
    id: p.id,
    student: p.estudiante_nombre || p.student || '',
    fee: p.fee !== undefined ? p.fee : p.matricula_id,
    matricula_id: p.matricula_id || p.fee,
    monto: Number(p.monto ?? p.amount ?? 0),
    metodo: p.metodo || p.method || '',
    fecha: p.fecha || p.date || '',
    estado: p.estado || p.status || 'Pendiente',
    ciclo: p.ciclo_nombre || ''
  });

  // ==========================================
  // CARGAR DATOS DESDE EL BACKEND
  // ==========================================

  const fetchBackendData = useCallback(async () => {
    setLoading(true);

    try {
      let isConnected = false;
      try {
        const health = await healthAPI.check();
        if (health && health.status === 'OK') {
          isConnected = true;
        }
      } catch {
        isConnected = false;
      }

      setBackendConnected(isConnected);

      if (!isConnected) {
        setApiError('No se pudo conectar con el servidor. Intenta nuevamente en unos momentos.');
        setStudents(initialStudents);
        setCycles(initialCycles);
        if (!localStorage.getItem('nova_payments')) {
          setPayments(initialPayments);
        }
        return;
      }

      const hasToken = Boolean(getToken());
      const [sRes, cRes, pRes, eRes] = await Promise.allSettled([
        hasToken ? studentsAPI.getAll() : Promise.resolve(null),
        cyclesAPI.getAll(),
        hasToken ? paymentsAPI.getAll() : Promise.resolve(null),
        hasToken ? enrollmentsAPI.getAll() : Promise.resolve(null)
      ]);

      if (sRes.status === 'fulfilled' && Array.isArray(sRes.value)) {
        setStudents(sRes.value.map(mapStudent));
      } else {
        setStudents(initialStudents);
      }

      if (cRes.status === 'fulfilled' && Array.isArray(cRes.value)) {
        setCycles(cRes.value.map(mapCycle));
      } else {
        setCycles(initialCycles);
      }

      if (pRes.status === 'fulfilled' && Array.isArray(pRes.value)) {
        const mappedBackend = pRes.value.map(mapPayment);
        setPayments((prev) => {
          const merged = [...mappedBackend];
          prev.forEach((lp) => {
            if (!merged.some((bp) => Number(bp.id) === Number(lp.id))) {
              merged.push(lp);
            }
          });
          return merged;
        });
      }

      if (eRes.status === 'fulfilled' && Array.isArray(eRes.value)) {
        setEnrollments(eRes.value);
        setFees((prevFees) => {
          const newFees = [...prevFees];
          let maxId = Math.max(0, ...newFees.map(f => f.id || 0));
          eRes.value.forEach((enr) => {
            const hasFee = newFees.some(f => Number(f.student) === Number(enr.estudiante_id));
            if (!hasFee && Number(enr.costo_total || enr.ciclo_precio || 0) > 0) {
              maxId++;
              newFees.push({
                id: maxId,
                student: Number(enr.estudiante_id),
                cycle: Number(enr.ciclo_id || 1),
                numero: 1,
                monto: Number(enr.costo_total || enr.ciclo_precio || 0),
                vence: enr.fecha_matricula ? new Date(enr.fecha_matricula).toISOString().slice(0, 10) : '2026-12-15'
              });
            }
          });
          return newFees;
        });
      }

      setApiError(null);

    } catch (err) {
      setBackendConnected(false);
      setApiError(err.message);
      setStudents(initialStudents);
      setCycles(initialCycles);
      if (!localStorage.getItem('nova_payments')) {
        setPayments(initialPayments);
      }

    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBackendData();
  }, [fetchBackendData, user]);

  // ==========================================
  // OPERACIONES CRUD DE ESTUDIANTES
  // ==========================================

  const addStudent = async (data) => {
    try {
      const payload = {
        name: data.nombre,
        email: data.correo,
        dni: data.dni,
        phone: data.telefono || '999999999',
        cycle: data.ciclo || 'Ordinario'
      };

      const res = await studentsAPI.create(payload);
      const created = mapStudent(res.student || res);

      setStudents((prev) => [...prev, created]);
      return true;

    } catch (err) {
      alert(`Error al registrar estudiante: ${err.message}`);
      return false;
    }
  };

  const updateStudent = async (id, data) => {
    try {
      const payload = {
        name: data.nombre,
        email: data.correo,
        dni: data.dni,
        phone: data.telefono,
        cycle: data.ciclo
      };

      const res = await studentsAPI.update(id, payload);
      const updated = mapStudent(res.student || res);

      setStudents((prev) =>
        prev.map((s) => s.id === Number(id) ? updated : s)
      );

      return true;

    } catch (err) {
      alert(`Error al actualizar estudiante: ${err.message}`);
      return false;
    }
  };

  const deleteStudent = async (id) => {
    try {
      await studentsAPI.delete(id);

      setStudents((prev) =>
        prev.filter((s) => s.id !== Number(id))
      );

      return true;

    } catch (err) {
      alert(`Error al eliminar estudiante: ${err.message}`);
      return false;
    }
  };

  // ==========================================
  // OPERACIONES CRUD DE CICLOS
  // ==========================================

  const addCycle = async (data) => {
    try {
      const payload = {
        name: data.nombre,
        price: Number(data.costo),
        horario: data.horario
      };

      const res = await cyclesAPI.create(payload);
      const created = mapCycle(res.cycle || res);

      setCycles((prev) => [...prev, created]);
      return true;

    } catch (err) {
      alert(`Error al registrar ciclo: ${err.message}`);
      return false;
    }
  };

  const updateCycle = async (id, data) => {
    try {
      const payload = {
        name: data.nombre,
        price: Number(data.costo),
        horario: data.horario
      };

      const res = await cyclesAPI.update(id, payload);
      const updated = mapCycle(res.cycle || res);

      setCycles((prev) =>
        prev.map((c) => c.id === Number(id) ? updated : c)
      );

      return true;

    } catch (err) {
      alert(`Error al actualizar ciclo: ${err.message}`);
      return false;
    }
  };

  const deleteCycle = async (id) => {
    try {
      await cyclesAPI.delete(id);

      setCycles((prev) =>
        prev.filter((c) => c.id !== Number(id))
      );

      return true;

    } catch (err) {
      alert(`Error al eliminar ciclo: ${err.message}`);
      return false;
    }
  };

  // ==========================================
  // OPERACIONES DE PAGOS
  // ==========================================

  const addPayment = async (matriculaId, amount, method) => {
    const value = Number(amount);

    if (!matriculaId || !Number.isFinite(value) || value <= 0) {
      alert('Ingresa un monto válido y una matrícula.');
      return false;
    }

    try {
      const res = await paymentsAPI.create({
        matricula_id: Number(matriculaId),
        amount: value,
        method,
        date: new Date().toISOString().slice(0, 10)
      });

      const created = mapPayment(res.payment || res);
      setPayments((prev) => [...prev, created]);
      return true;

    } catch (err) {
      console.warn('Aviso al registrar pago en backend:', err.message);
      const targetFee = fees.find((f) => Number(f.id) === Number(matriculaId));
      const targetStudent = targetFee ? students.find((s) => Number(s.id) === Number(targetFee.student)) : null;

      const localPayment = {
        id: nextId(payments),
        student: targetStudent ? targetStudent.nombre : 'Estudiante',
        fee: Number(matriculaId),
        matricula_id: Number(matriculaId),
        monto: value,
        amount: value,
        metodo: method,
        method: method,
        fecha: new Date().toISOString().slice(0, 10),
        date: new Date().toISOString().slice(0, 10),
        estado: 'Aprobado',
        status: 'Aprobado'
      };

      setPayments((prev) => [...prev, localPayment]);
      return true;
    }
  };

  const updatePayment = async (id, data) => {
    try {
      const payload = {
        amount: Number(data.monto ?? data.amount),
        method: data.metodo ?? data.method,
        date: data.fecha ?? data.date,
        receipt: data.receipt
      };

      Object.keys(payload).forEach((key) => {
        if (payload[key] === undefined) {
          delete payload[key];
        }
      });

      const res = await paymentsAPI.update(id, payload);
      const updated = mapPayment(res.payment || res);

      setPayments((prev) =>
        prev.map((p) => p.id === Number(id) ? updated : p)
      );

      return true;

    } catch (err) {
      alert(`Error al actualizar pago: ${err.message}`);
      return false;
    }
  };

  const cancelPayment = async (id) => {
    if (!confirm('¿Estás seguro de anular este pago? Esta acción no se puede deshacer.')) {
      return false;
    }

    try {
      const res = await paymentsAPI.cancel(id);
      const cancelled = mapPayment(res.payment || res);

      setPayments((prev) =>
        prev.map((p) => p.id === Number(id) ? cancelled : p)
      );

      alert('✓ Pago anulado con éxito.');
      return true;

    } catch (err) {
      alert(`Error al anular pago: ${err.message}`);
      return false;
    }
  };

  // ==========================================
  // CÁLCULOS Y UTILIDADES
  // ==========================================

  const paid = (feeId) => {
    const fee = fees.find(
      (item) => Number(item.id) === Number(feeId)
    );

    if (!fee) return 0;

    const student = students.find(
      (item) => Number(item.id) === Number(fee.student)
    );

    return payments
      .filter((p) => {
        const status = p.estado || p.status;
        if (status !== 'Aprobado') return false;

        if (p.fee !== undefined && p.fee !== null) {
          return Number(p.fee) === Number(feeId);
        }

        return (
          student &&
          p.student === student.nombre
        );
      })
      .reduce(
        (sum, p) => sum + Number(p.monto ?? p.amount ?? 0),
        0
      );
  };

  const balance = (fee) =>
    Math.max(
      0,
      Math.round((Number(fee.monto) - paid(fee.id)) * 100) / 100
    );

  const feeLabel = (fee) =>
    `${students.find((s) => s.id === fee.student)?.nombre || 'Estudiante'} · cuota ${fee.numero} · saldo ${money(balance(fee))}`;

  const studentName = (id) =>
    students.find((s) => s.id === id)?.nombre || '—';

  const currentStudent = students.find((s) => {
    if (!user) return false;
    const uEmail = (user.email || '').toLowerCase().trim();
    const sEmail = (s.email || s.correo || '').toLowerCase().trim();
    const uName = (user.nombre || '').toLowerCase().trim();
    const sName = (s.nombre || '').toLowerCase().trim();

    if (user.id && (Number(s.usuario_id) === Number(user.id) || Number(s.id) === Number(user.id))) {
      return true;
    }
    if (uEmail && sEmail) {
      if (uEmail === sEmail) return true;
      const uPrefix = uEmail.split('@')[0];
      const sPrefix = sEmail.split('@')[0];
      if (uPrefix && sPrefix && uPrefix === sPrefix) return true;
    }
    if (uName && sName && (sName.includes(uName) || uName.includes(sName))) {
      return true;
    }
    return false;
  }) || (user && (user.role === 'estudiante' || user.rol === 'estudiante') ? (students.find(s => s.id === 1) || students[0]) : null);

  const studentFees = fees.filter((f) => {
    if (currentStudent) {
      return Number(f.student) === Number(currentStudent.id);
    }
    if (user?.id) {
      return Number(f.student) === Number(user.id);
    }
    return Number(f.student) === 1;
  });

  // ==========================================
  // REVISIÓN DE COMPROBANTES
  // ==========================================

  const review = async (receipt, approved) => {
    if (receipt.estado !== 'Pendiente') return;

    if (approved) {
      if (!confirm(`¿Confirmas la aprobación del comprobante de S/ ${Number(receipt.monto).toFixed(2)} (${receipt.metodo})? Se registrará el pago correspondiente.`)) {
        return;
      }

      const ok = await addPayment(
        receipt.fee,
        receipt.monto,
        receipt.metodo
      );

      if (!ok) return;

      setReceipts((prev) =>
        prev.map((item) =>
          item.id === receipt.id
            ? { ...item, estado: 'Aprobado' }
            : item
        )
      );

      alert(`✓ Comprobante por S/ ${Number(receipt.monto).toFixed(2)} aprobado con éxito.`);

    } else {
      const reason = prompt('Indica el motivo del rechazo del comprobante:');

      if (reason === null) return;

      if (!reason.trim()) {
        alert('Debes escribir un motivo para rechazar el comprobante.');
        return;
      }

      if (!confirm(`¿Confirmas el rechazo del comprobante por el siguiente motivo:\n"${reason.trim()}"?`)) {
        return;
      }

      setReceipts((prev) =>
        prev.map((item) =>
          item.id === receipt.id
            ? {
              ...item,
              estado: 'Rechazado',
              motivo: reason.trim()
            }
            : item
        )
      );

      alert('✓ El comprobante ha sido marcado como Rechazado.');
    }
  };

  // ==========================================
  // CERRAR SESIÓN
  // ==========================================

  const logout = () => {
    removeToken();
    setUser(null);
  };

  // ==========================================
  // OPERACIONES CRUD DE MATRÍCULAS
  // ==========================================

  const addEnrollment = async (data) => {
    try {
      const res = await enrollmentsAPI.create({
        estudiante_id: data.estudiante_id,
        ciclo_id: data.ciclo_id,
        costo_total: data.costo_total,
        fecha_matricula: data.fecha_matricula || new Date().toISOString().slice(0, 10),
        observacion: data.observacion || null
      });
      const created = res.enrollment || res;
      setEnrollments((prev) => [...prev, created]);
      return true;
    } catch (err) {
      alert(`Error al registrar matrícula: ${err.message}`);
      return false;
    }
  };

  const updateEnrollment = async (id, data) => {
    try {
      const res = await enrollmentsAPI.update(id, data);
      const updated = res.enrollment || res;
      setEnrollments((prev) =>
        prev.map((e) => e.id === Number(id) ? updated : e)
      );
      return true;
    } catch (err) {
      alert(`Error al actualizar matrícula: ${err.message}`);
      return false;
    }
  };

  const deleteEnrollment = async (id) => {
    try {
      await enrollmentsAPI.delete(id);
      setEnrollments((prev) => prev.filter((e) => e.id !== Number(id)));
      return true;
    } catch (err) {
      alert(`Error al eliminar matrícula: ${err.message}`);
      return false;
    }
  };

  // ==========================================
  // CONTEXTO GLOBAL
  // ==========================================

  const value = {
    students,
    setStudents,
    addStudent,
    updateStudent,
    deleteStudent,

    cycles,
    setCycles,
    addCycle,
    updateCycle,
    deleteCycle,

    enrollments,
    setEnrollments,
    addEnrollment,
    updateEnrollment,
    deleteEnrollment,

    fees,
    setFees,

    payments,
    setPayments,
    addPayment,
    updatePayment,
    cancelPayment,

    receipts,
    setReceipts,

    user,
    setUser,
    login,
    register,

    loading,
    apiError,
    backendConnected,

    studentFees,
    paid,
    balance,
    feeLabel,
    studentName,
    money,
    nextId,

    review,
    logout,
    fetchBackendData
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp debe ser utilizado dentro de un AppProvider');
  }

  return context;
}

export default AppContext;
