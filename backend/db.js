import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'gym.db');

export const db = new DatabaseSync(dbPath);

// Inicializar tablas
db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT,
    color TEXT DEFAULT 'emerald',
    active INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    dni TEXT,
    phone TEXT,
    email TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    activity_id INTEGER NOT NULL REFERENCES activities(id),
    amount REAL NOT NULL,
    payment_method TEXT NOT NULL,
    payment_date TEXT NOT NULL,
    start_date TEXT NOT NULL,
    due_date TEXT NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

/**
 * Normaliza y formatea cualquier fecha o cadena a formato estándar ISO 'YYYY-MM-DD'.
 * Es seguro frente a desfasajes de zona horaria (UTC vs Local) al evitar conversiones
 * automáticas de medianoche en cadenas ya formateadas.
 * 
 * @param {Date|string|number} date - Objeto Date, timestamp o cadena de fecha.
 * @returns {string} Fecha formateada como 'YYYY-MM-DD', o cadena vacía si es inválida.
 * @example
 * formatDate('2026-10-09') // '2026-10-09'
 * formatDate(new Date(2026, 9, 9)) // '2026-10-09'
 */
export function formatDate(date) {
  if (!date) return '';
  if (typeof date === 'string') {
    const match = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  }
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Añade un número específico de meses a una fecha en formato 'YYYY-MM-DD',
 * respetando estrictamente los límites de días naturales de cada mes (calendario gregoriano).
 * Evita desbordes no deseados (ej: 31 de Enero + 1 mes ajusta al 28 o 29 de Febrero,
 * en lugar de desbordar a los primeros días de Marzo).
 * 
 * @param {string} dateStr - Fecha base en formato 'YYYY-MM-DD'.
 * @param {number} [months=1] - Cantidad de meses a adicionar (por defecto 1).
 * @returns {string} Nueva fecha en formato 'YYYY-MM-DD'.
 * @example
 * addMonths('2026-01-31', 1) // '2026-02-28' (no bisiesto)
 * addMonths('2024-01-31', 1) // '2024-02-29' (bisiesto)
 * addMonths('2026-03-31', 1) // '2026-04-30'
 */
export function addMonths(dateStr, months = 1) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  let targetYear = parseInt(match[1], 10);
  let targetMonth = parseInt(match[2], 10) + months;
  const day = parseInt(match[3], 10);

  while (targetMonth > 12) {
    targetYear += 1;
    targetMonth -= 12;
  }
  while (targetMonth < 1) {
    targetYear -= 1;
    targetMonth += 12;
  }

  // Último día del mes objetivo (año, mes, 0 da el último día del mes)
  const daysInTarget = new Date(targetYear, targetMonth, 0).getDate();
  const targetDay = Math.min(day, daysInTarget);

  const yStr = String(targetYear).padStart(4, '0');
  const mStr = String(targetMonth).padStart(2, '0');
  const dStr = String(targetDay).padStart(2, '0');
  return `${yStr}-${mStr}-${dStr}`;
}

// Sembrar datos iniciales si no existen actividades
const countStmt = db.prepare('SELECT COUNT(*) as count FROM activities');
const actCount = countStmt.get();

if (actCount.count === 0) {
  console.log('Sembrando actividades y socios iniciales de prueba...');

  const insertActivity = db.prepare(`
    INSERT INTO activities (name, price, description, color, active)
    VALUES (?, ?, ?, ?, 1)
  `);

  insertActivity.run('Pase Libre Gimnasio (Musculación)', 25000, 'Acceso ilimitado a sala de pesas y máquinas', 'emerald');
  insertActivity.run('CrossFit / Entrenamiento Funcional', 28000, 'Clases grupales de alta intensidad con profesor', 'orange');
  insertActivity.run('Spinning / Ciclismo Indoor', 22000, '3 clases semanales de spinning', 'cyan');
  insertActivity.run('Boxeo Recreativo & Sparring', 24000, 'Técnica de combate, cardio y resistencia', 'rose');
  insertActivity.run('Yoga & Flexibilidad', 20000, 'Martes y Jueves, posturas y elongación', 'purple');

  const insertMember = db.prepare(`
    INSERT INTO members (name, dni, phone, email, notes)
    VALUES (?, ?, ?, ?, ?)
  `);

  const m1 = insertMember.run('Lucas Benítez', '38450123', '+54 9 11 4455-8899', 'lucas.b@gmail.com', 'Apto físico presentado').lastInsertRowid;
  const m2 = insertMember.run('Camila Rodríguez', '40123987', '+54 9 11 5566-7788', 'cami.rodriguez@hotmail.com', 'Turno tarde').lastInsertRowid;
  const m3 = insertMember.run('Martín Gómez', '35987412', '+54 9 11 2233-4455', 'mgomez@yahoo.com', 'Debe certificado médico').lastInsertRowid;
  const m4 = insertMember.run('Valeria Rossi', '42332111', '+54 9 11 7788-9900', 'vale.rossi@gmail.com', 'Paga siempre por transferencia').lastInsertRowid;
  const m5 = insertMember.run('Santiago Morales', '39111222', '+54 9 11 3344-5566', 'santi.morales@outlook.com', 'Vence pronto').lastInsertRowid;
  const m6 = insertMember.run('Florencia Peña', '37890456', '+54 9 11 6677-8899', 'flor.p@gmail.com', 'Nuevo ingreso').lastInsertRowid;

  const insertPayment = db.prepare(`
    INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const today = new Date();
  
  // M1: Pagó hace 5 días -> Vigente por 25 días más
  const d1 = new Date(today);
  d1.setDate(d1.getDate() - 5);
  const pDate1 = formatDate(d1);
  const dueDate1 = formatDate(new Date(d1.getFullYear(), d1.getMonth() + 1, d1.getDate()));
  insertPayment.run(m1, 1, 25000, 'Efectivo', pDate1, pDate1, dueDate1, 'Pago mensual completo');

  // M2: Pagó hace 10 días -> Vigente
  const d2 = new Date(today);
  d2.setDate(d2.getDate() - 10);
  const pDate2 = formatDate(d2);
  const dueDate2 = formatDate(new Date(d2.getFullYear(), d2.getMonth() + 1, d2.getDate()));
  insertPayment.run(m2, 2, 28000, 'Transferencia Bancaria', pDate2, pDate2, dueDate2, 'Comprobante #4492');

  // M3: Pagó hace 38 días -> VENCIDO (No vigente)
  const d3 = new Date(today);
  d3.setDate(d3.getDate() - 38);
  const pDate3 = formatDate(d3);
  const dueDate3 = formatDate(new Date(d3.getFullYear(), d3.getMonth() + 1, d3.getDate()));
  insertPayment.run(m3, 1, 25000, 'Efectivo', pDate3, pDate3, dueDate3, 'Mes anterior impago');

  // M4: Pagó hace 45 días -> VENCIDO (No vigente)
  const d4 = new Date(today);
  d4.setDate(d4.getDate() - 45);
  const pDate4 = formatDate(d4);
  const dueDate4 = formatDate(new Date(d4.getFullYear(), d4.getMonth() + 1, d4.getDate()));
  insertPayment.run(m4, 3, 22000, 'Mercado Pago', pDate4, pDate4, dueDate4, 'Avisar por WhatsApp');

  // M5: Pagó hace 28 días -> Vence en 2 o 3 días (POR VENCER)
  const d5 = new Date(today);
  d5.setDate(d5.getDate() - 28);
  const pDate5 = formatDate(d5);
  const dueDate5 = formatDate(new Date(d5.getFullYear(), d5.getMonth() + 1, d5.getDate()));
  insertPayment.run(m5, 4, 24000, 'Tarjeta de Débito', pDate5, pDate5, dueDate5, 'Recordatorio activado');

  // M6: Sin pago previo aún (Nuevo socio registrado)
}
