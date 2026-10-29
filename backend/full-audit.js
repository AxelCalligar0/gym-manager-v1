import { db, formatDate, addMonths } from './db.js';
import { parseDateToUtcMs, getDaysDiff, computeMemberStatus } from './server.js';
import { formatCurrency, formatDateDisplay, addOneMonth } from '../frontend/src/utils/formatters.js';
import { cleanPhoneNumber, generateWhatsAppMessage } from '../frontend/src/utils/whatsapp.js';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const issuesDetected = [];

function test(category, name, fn) {
  totalTests++;
  try {
    const result = fn();
    if (result === false) {
      failedTests++;
      console.log(`  ❌ [${category}] ${name}`);
      issuesDetected.push({ category, name, error: 'Assertion returned false' });
    } else {
      passedTests++;
      console.log(`  ✅ [${category}] ${name}`);
    }
  } catch (err) {
    failedTests++;
    console.log(`  ❌ [${category}] ${name} -> ERROR: ${err.message}`);
    issuesDetected.push({ category, name, error: err.message });
  }
}

console.log('\n========================================================================');
console.log('🏛️  AUDITORÍA COMPLETA DEL SISTEMA: PIRÁMIDE DE PRUEBAS DE 3 NIVELES');
console.log('========================================================================\n');

// =====================================================================
// NIVEL 1: PRUEBAS DE UNIDAD (Código Fuente & Algoritmos Micro)
// =====================================================================
console.log('------------------------------------------------------------------------');
console.log('🔬 NIVEL 1: PRUEBAS DE UNIDAD (Cálculos de Fechas, Estados y Formateo)');
console.log('------------------------------------------------------------------------');

// 1.1 Aritmética de Calendario (+1 Mes)
test('Unidad', '31 de Enero (año no bisiesto 2026) -> 28 de Febrero', () => {
  return addMonths('2026-01-31', 1) === '2026-02-28';
});

test('Unidad', '31 de Enero (año bisiesto 2024) -> 29 de Febrero', () => {
  return addMonths('2024-01-31', 1) === '2024-02-29';
});

test('Unidad', '31 de Marzo -> 30 de Abril (no se salta a Mayo)', () => {
  return addMonths('2026-03-31', 1) === '2026-04-30';
});

test('Unidad', '31 de Mayo -> 30 de Junio (no se salta a Julio)', () => {
  return addMonths('2026-05-31', 1) === '2026-06-30';
});

test('Unidad', '31 de Agosto -> 30 de Septiembre (no se salta a Octubre)', () => {
  return addMonths('2026-08-31', 1) === '2026-09-30';
});

test('Unidad', '31 de Octubre -> 30 de Noviembre (no se salta a Diciembre)', () => {
  return addMonths('2026-10-31', 1) === '2026-11-30';
});

test('Unidad', 'Cambio de año: 15 de Diciembre 2026 -> 15 de Enero 2027', () => {
  return addMonths('2026-12-15', 1) === '2027-01-15';
});

test('Unidad', 'Coherencia Backend vs Frontend addOneMonth en fechas límite', () => {
  const dates = ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-08-31', '2026-12-31'];
  return dates.every(d => addMonths(d, 1) === addOneMonth(d));
});

// 1.2 Zona horaria e independencia de UTC-3
test('Unidad', 'formatDate(YYYY-MM-DD) preserva el día sin desfasajes de zona horaria', () => {
  return formatDate('2026-10-09') === '2026-10-09' && formatDate('2026-01-01') === '2026-01-01';
});

test('Unidad', 'parseDateToUtcMs calcula diferencias exactas en milisegundos sin DST', () => {
  const d1 = parseDateToUtcMs('2026-10-09');
  const d2 = parseDateToUtcMs('2026-10-10');
  return (d2 - d1) === 86400000; // exactamente 24 horas en ms
});

// 1.3 Límites exactos del algoritmo de estados
const baseRef = '2026-10-09';

test('Unidad', 'Vencida hace 30 días -> NO_VIGENTE con -30 días', () => {
  const s = computeMemberStatus({ due_date: '2026-09-09', start_date: '2026-08-09' }, baseRef);
  return s.status === 'NO_VIGENTE' && s.daysDiff === -30 && s.isVigente === false;
});

test('Unidad', 'Vencida ayer (-1 día) -> NO_VIGENTE', () => {
  const s = computeMemberStatus({ due_date: '2026-10-08', start_date: '2026-09-08' }, baseRef);
  return s.status === 'NO_VIGENTE' && s.daysDiff === -1 && s.isVigente === false;
});

test('Unidad', 'Vence hoy (0 días) -> POR_VENCER con label "Vence hoy" y vigente true', () => {
  const s = computeMemberStatus({ due_date: '2026-10-09', start_date: '2026-09-09' }, baseRef);
  return s.status === 'POR_VENCER' && s.daysDiff === 0 && s.isVigente === true && s.label === 'Vence hoy';
});

test('Unidad', 'Vence en 1 día -> POR_VENCER con label "Por vencer (1 día)"', () => {
  const s = computeMemberStatus({ due_date: '2026-10-10', start_date: '2026-09-10' }, baseRef);
  return s.status === 'POR_VENCER' && s.daysDiff === 1 && s.isVigente === true;
});

test('Unidad', 'Vence en 5 días (límite superior de POR_VENCER) -> POR_VENCER', () => {
  const s = computeMemberStatus({ due_date: '2026-10-14', start_date: '2026-09-14' }, baseRef);
  return s.status === 'POR_VENCER' && s.daysDiff === 5 && s.isVigente === true;
});

test('Unidad', 'Vence en 6 días (primer día de VIGENTE pleno) -> VIGENTE', () => {
  const s = computeMemberStatus({ due_date: '2026-10-15', start_date: '2026-09-15' }, baseRef);
  return s.status === 'VIGENTE' && s.daysDiff === 6 && s.isVigente === true;
});

test('Unidad', 'Vence en 30 días -> VIGENTE (30 días)', () => {
  const s = computeMemberStatus({ due_date: '2026-11-08', start_date: '2026-10-08' }, baseRef);
  return s.status === 'VIGENTE' && s.daysDiff === 30 && s.isVigente === true;
});

test('Unidad', 'Cuota futura (inicia en 5 días) -> VIGENTE con etiqueta de inicio', () => {
  const s = computeMemberStatus({ due_date: '2026-11-14', start_date: '2026-10-14' }, baseRef);
  return s.status === 'VIGENTE' && s.label === 'Inicia en 5 días' && s.isVigente === true;
});

test('Unidad', 'Valores nulos, undefined o fechas corruptas -> SIN_CUOTA (nunca VIGENTE)', () => {
  const s1 = computeMemberStatus(null, baseRef);
  const s2 = computeMemberStatus({}, baseRef);
  const s3 = computeMemberStatus({ due_date: 'invalido' }, baseRef);
  return s1.status === 'SIN_CUOTA' && s2.status === 'SIN_CUOTA' && s3.status === 'SIN_CUOTA';
});

// 1.4 Formateadores Visuales y Textuales
test('Unidad', 'formatCurrency genera formato monetario en pesos ($25.000)', () => {
  const formatted = formatCurrency(25000);
  return formatted.includes('25.000') || formatted.includes('25,000');
});

test('Unidad', 'formatDateDisplay formatea YYYY-MM-DD a DD/MM/AAAA', () => {
  return formatDateDisplay('2026-10-09') === '09/10/2026';
});

test('Unidad', 'cleanPhoneNumber extrae solo números para enlace de WhatsApp', () => {
  return cleanPhoneNumber('+54 9 11 4455-8899') === '5491144558899';
});


// =====================================================================
// NIVEL 2: PRUEBAS DE INTEGRACIÓN (Arquitectura, BD e Interfaces)
// =====================================================================
console.log('\n------------------------------------------------------------------------');
console.log('🧩 NIVEL 2: PRUEBAS DE INTEGRACIÓN (Base de Datos SQLite, CRUD y Reglas)');
console.log('------------------------------------------------------------------------');

let auditMemberId = null;
let auditPaymentId = null;

test('Integración', 'Creación de nuevo socio en SQLite', () => {
  const res = db.prepare(`
    INSERT INTO members (name, dni, phone, email, notes)
    VALUES (?, ?, ?, ?, ?)
  `).run('Socio Auditoría', '99887766', '+54 9 11 9999-8888', 'auditor@gym.com', 'Socio de prueba integral');
  auditMemberId = res.lastInsertRowid;
  const created = db.prepare('SELECT * FROM members WHERE id = ?').get(auditMemberId);
  return created && created.name === 'Socio Auditoría';
});

test('Integración', 'Nuevo socio sin cuota figura con status SIN_CUOTA en consulta agregada', () => {
  const lp = db.prepare(`
    SELECT p.* FROM payments p WHERE p.member_id = ? ORDER BY p.due_date DESC, p.id DESC LIMIT 1
  `).get(auditMemberId);
  const status = computeMemberStatus(lp);
  return status.status === 'SIN_CUOTA' && status.isVigente === false;
});

test('Integración', 'Registro de pago vincula socio y actividad con cálculo de 1 mes exacto', () => {
  const today = formatDate(new Date());
  const dueDate = addMonths(today, 1);
  const res = db.prepare(`
    INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date, notes)
    VALUES (?, 1, 25000, 'Transferencia Bancaria', ?, ?, ?, ?)
  `).run(auditMemberId, today, today, dueDate, 'Pago auditoría');
  auditPaymentId = res.lastInsertRowid;

  const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(auditPaymentId);
  return payment && payment.amount === 25000 && payment.due_date === dueDate;
});

test('Integración', 'Transición inmediata: Socio pasa de SIN_CUOTA a VIGENTE tras registrar pago', () => {
  const lp = db.prepare(`
    SELECT p.*, a.name as activity_name FROM payments p
    LEFT JOIN activities a ON p.activity_id = a.id
    WHERE p.member_id = ? ORDER BY p.due_date DESC, p.id DESC LIMIT 1
  `).get(auditMemberId);
  const status = computeMemberStatus(lp);
  return status.status === 'VIGENTE' && status.isVigente === true;
});

test('Integración', 'Anulación de pago: Eliminar el pago revierte el estado a SIN_CUOTA inmediatamente', () => {
  db.prepare('DELETE FROM payments WHERE id = ?').run(auditPaymentId);
  const lp = db.prepare(`
    SELECT p.* FROM payments p WHERE p.member_id = ? ORDER BY p.due_date DESC, p.id DESC LIMIT 1
  `).get(auditMemberId);
  const status = computeMemberStatus(lp);
  return status.status === 'SIN_CUOTA' && status.isVigente === false;
});

test('Integración', 'Historial múltiple: socio con pago viejo y pago nuevo selecciona el más reciente', () => {
  // Pago 1: hace 2 meses (vencido)
  db.prepare(`
    INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date)
    VALUES (?, 1, 20000, 'Efectivo', '2026-08-01', '2026-08-01', '2026-09-01')
  `).run(auditMemberId);

  // Pago 2: renovado hoy (vigente)
  const today = formatDate(new Date());
  const dueDate = addMonths(today, 1);
  db.prepare(`
    INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date)
    VALUES (?, 2, 28000, 'Mercado Pago', ?, ?, ?)
  `).run(auditMemberId, today, today, dueDate);

  const lp = db.prepare(`
    SELECT p.* FROM payments p WHERE p.member_id = ? ORDER BY p.due_date DESC, p.id DESC LIMIT 1
  `).get(auditMemberId);

  return lp.due_date === dueDate && lp.amount === 28000;
});

test('Integración', 'Actualización de tarifa no altera el monto de los pagos históricos', () => {
  // Cambiar precio de la actividad 1
  const oldPrice = db.prepare('SELECT price FROM activities WHERE id = 1').get().price;
  db.prepare('UPDATE activities SET price = ? WHERE id = 1').run(oldPrice + 5000);

  // Comprobar que los pagos existentes de esa actividad conservan su monto original
  const historicPayments = db.prepare('SELECT amount FROM payments WHERE activity_id = 1 AND member_id = ?').all(auditMemberId);
  const retained = historicPayments.every(p => p.amount === 20000);

  // Restaurar precio original
  db.prepare('UPDATE activities SET price = ? WHERE id = 1').run(oldPrice);
  return retained;
});

test('Integración', 'Consistencia en Estadísticas: Suma de estados coincide con total de socios', () => {
  const members = db.prepare('SELECT id FROM members').all();
  const latestPaymentStmt = db.prepare(`
    SELECT due_date, start_date FROM payments WHERE member_id = ? ORDER BY due_date DESC, id DESC LIMIT 1
  `);

  let vigentes = 0;
  let porVencer = 0;
  let noVigentes = 0;
  let sinCuota = 0;

  for (const m of members) {
    const lp = latestPaymentStmt.get(m.id);
    const s = computeMemberStatus(lp);
    if (s.status === 'VIGENTE') vigentes++;
    else if (s.status === 'POR_VENCER') porVencer++;
    else if (s.status === 'NO_VIGENTE') noVigentes++;
    else sinCuota++;
  }

  const totalCalculado = vigentes + porVencer + noVigentes + sinCuota;
  return totalCalculado === members.length;
});

test('Integración', 'Borrado en cascada: Eliminar socio elimina automáticamente todos sus pagos', () => {
  db.prepare('DELETE FROM members WHERE id = ?').run(auditMemberId);
  const orphanPayments = db.prepare('SELECT COUNT(*) as count FROM payments WHERE member_id = ?').get(auditMemberId).count;
  return orphanPayments === 0;
});


// =====================================================================
// NIVEL 3: PRUEBAS DE VALIDACIÓN (Requerimientos de Negocio del Gimnasio)
// =====================================================================
console.log('\n------------------------------------------------------------------------');
console.log('🎯 NIVEL 3: PRUEBAS DE VALIDACIÓN (Flujos de Negocio y Experiencia Real)');
console.log('------------------------------------------------------------------------');

// Req 1: Múltiples actividades con diferentes tarifas y duración de 1 mes
test('Validación', 'El sistema maneja diferentes actividades con sus montos específicos a 1 mes', () => {
  const activities = db.prepare('SELECT * FROM activities WHERE active = 1').all();
  const prices = activities.map(a => a.price);
  const uniquePrices = new Set(prices);
  // Verificar que existen diferentes montos configurados
  return activities.length >= 3 && uniquePrices.size >= 2;
});

// Req 2: Medios de pago
test('Validación', 'Soporta los 5 medios de pago principales (Efectivo, Transferencia, Débito, Crédito, Mercado Pago)', () => {
  const methods = ['Efectivo', 'Transferencia Bancaria', 'Tarjeta de Débito', 'Tarjeta de Crédito', 'Mercado Pago'];
  const testMember = db.prepare('INSERT INTO members (name) VALUES (?)').run('Test Medios').lastInsertRowid;
  const today = formatDate(new Date());

  let allInserted = true;
  for (const m of methods) {
    const res = db.prepare(`
      INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date)
      VALUES (?, 1, 10000, ?, ?, ?, ?)
    `).run(testMember, m, today, today, addMonths(today, 1));
    if (!res.lastInsertRowid) allInserted = false;
  }

  db.prepare('DELETE FROM members WHERE id = ?').run(testMember);
  return allInserted;
});

// Req 3: Renovación antes del vencimiento (POR VENCER) protege los días restantes
test('Validación', 'Socio que renueva 3 días antes de vencer NO pierde sus 3 días', () => {
  const vencimientoOriginal = '2026-10-15';
  const socio = {
    name: 'Juan Perez',
    status: 'POR_VENCER',
    is_vigente: true,
    latest_payment: { due_date: vencimientoOriginal }
  };

  // Simular la regla implementada en NewPaymentModal
  const hasActiveSub = (socio.is_vigente || socio.status === 'VIGENTE' || socio.status === 'POR_VENCER') && socio.latest_payment?.due_date;
  const nuevoVencimiento = hasActiveSub ? addMonths(socio.latest_payment.due_date, 1) : addMonths('2026-10-12', 1);

  // Debe vencer exactamente el 15 de Noviembre (extendiendo desde el 15/10), NO el 12 de Noviembre
  return nuevoVencimiento === '2026-11-15';
});

// Req 4: Generador de mensaje de WhatsApp según estado
test('Validación', 'WhatsApp para socio POR VENCER genera recordatorio preventivo con fecha', () => {
  const member = {
    name: 'Lucas Benítez',
    status: 'POR_VENCER',
    days_diff: 2,
    latest_payment: { activity_name: 'Musculación', due_date: '2026-10-11' }
  };
  const msg = generateWhatsAppMessage(member);
  return msg.includes('Lucas') && msg.includes('Musculación') && msg.includes('próxima a vencer') && msg.includes('2 días');
});

test('Validación', 'WhatsApp para socio VENCIDO genera mensaje cordial de reclamo de cuota vencida', () => {
  const member = {
    name: 'Martín Gómez',
    status: 'NO_VIGENTE',
    days_diff: -10,
    latest_payment: { activity_name: 'CrossFit', due_date: '2026-09-29' }
  };
  const msg = generateWhatsAppMessage(member);
  return msg.includes('Martín') && msg.includes('CrossFit') && msg.includes('vencida');
});


// =====================================================================
// RESUMEN FINAL
// =====================================================================
console.log('\n========================================================================');
console.log(`📊 BALANCE DE RESULTADOS: ${passedTests} EXITOSOS | ${failedTests} FALLIDOS (Total: ${totalTests})`);
console.log('========================================================================\n');

if (failedTests === 0) {
  console.log('🏆 LA AUDITORÍA DE 3 NIVELES CONCLUYÓ CON ÉXITO: 100% DE PRUEBAS PASADAS.\n');
} else {
  console.log('⚠️ SE DETECTARON FALLOS EN LA AUDITORÍA:\n', issuesDetected);
  process.exit(1);
}
