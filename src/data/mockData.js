
export const initialStudents = [
    {
        id: 1,
        nombre: 'María Fernanda López',
        dni: '71829304',
        correo: 'maria@nova.edu',
        email: 'maria@nova.edu',
        telefono: '987654321'
    },
    {
        id: 2,
        nombre: 'Carlos Mendoza Ruiz',
        dni: '72938405',
        correo: 'carlos@gmail.com',
        email: 'carlos@gmail.com',
        telefono: '976543210'
    },
    {
        id: 3,
        nombre: 'Andrea Quispe Soto',
        dni: '73049516',
        correo: 'andrea@gmail.com',
        email: 'andrea@gmail.com',
        telefono: '965432187'
    }
];

export const initialCycles = [
    { id: 1, nombre: 'Primera Opción', costo: 700, horario: 'Horario regular' },
    { id: 2, nombre: 'Ordinario', costo: 600, horario: 'Horario regular' },
    { id: 3, nombre: 'Intensivo', costo: 500, horario: 'Horario regular' }
];

export const initialFees = [
    { id: 1, student: 1, cycle: 3, numero: 1, monto: 250, vence: '2026-11-19' },
    { id: 2, student: 1, cycle: 3, numero: 2, monto: 250, vence: '2026-12-19' },
    { id: 3, student: 3, cycle: 2, numero: 1, monto: 200, vence: '2026-12-15' },
    { id: 4, student: 3, cycle: 2, numero: 2, monto: 200, vence: '2027-01-15' },
    { id: 5, student: 3, cycle: 2, numero: 3, monto: 200, vence: '2027-02-15' },
    { id: 6, student: 2, cycle: 3, numero: 1, monto: 450, vence: '2027-01-15' }
];

export const initialPayments = [];

export const initialReceipts = [];

export const money = (n) =>
    `S/ ${Number(n || 0).toFixed(2)}`;

export const nextId = (arr) =>
    Math.max(0, ...arr.map((x) => x.id)) + 1;
