
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001/api").replace(/\/+$/, "");

// ── Health Check ──────────────────────────────────────────────
export const healthAPI = {
  check: () => request("/health")
};

// ── Token helpers ─────────────────────────────────────────────
export const getToken = () => localStorage.getItem("nova_token");
export const setToken = (t) => localStorage.setItem("nova_token", t);
export const removeToken = () => localStorage.removeItem("nova_token");

// ── Función base de fetch ─────────────────────────────────────
async function request(endpoint, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const data = await response.json();

  if (!response.ok) {
    // Si el token expiró, limpiar sesión local
    if (response.status === 401 || response.status === 403) {
      removeToken();
    }
    throw new Error(data.message || "Error al comunicarse con el servidor");
  }

  return data;
}

// ── Autenticación ─────────────────────────────────────────────
export const authAPI = {
  login: (credentials) => request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  }),

  me: () => request("/auth/me"),

  register: (userData) => request("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData)
  })
};

// ── Estudiantes ───────────────────────────────────────────────
export const studentsAPI = {
  getAll:   ()         => request("/students"),
  getById:  (id)       => request(`/students/${id}`),
  create:   (student)  => request("/students", { method: "POST", body: JSON.stringify(student) }),
  update:   (id, data) => request(`/students/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete:   (id)       => request(`/students/${id}`, { method: "DELETE" })
};

// ── Ciclos ────────────────────────────────────────────────────
export const cyclesAPI = {
  getAll:   ()        => request("/cycles"),
  getById:  (id)      => request(`/cycles/${id}`),
  create:   (cycle)   => request("/cycles", { method: "POST", body: JSON.stringify(cycle) }),
  update:   (id, data)=> request(`/cycles/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete:   (id)      => request(`/cycles/${id}`, { method: "DELETE" })
};

// ── Matrículas ────────────────────────────────────────────────
export const enrollmentsAPI = {
  getAll:          ()            => request("/enrollments"),
  getById:         (id)          => request(`/enrollments/${id}`),
  getByStudent:    (studentId)   => request(`/enrollments/student/${studentId}`),
  create:          (enrollment)  => request("/enrollments", { method: "POST", body: JSON.stringify(enrollment) }),
  update:          (id, data)    => request(`/enrollments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete:          (id)          => request(`/enrollments/${id}`, { method: "DELETE" })
};

// ── Pagos ─────────────────────────────────────────────────────
export const paymentsAPI = {
  getAll:   ()         => request("/payments"),
  getById:  (id)       => request(`/payments/${id}`),
  create:   (payment)  => request("/payments", { method: "POST", body: JSON.stringify(payment) }),
  update:   (id, data) => request(`/payments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  cancel:   (id)       => request(`/payments/${id}/cancel`, { method: "PATCH" }),
  delete:   (id)       => request(`/payments/${id}`, { method: "DELETE" })
};

