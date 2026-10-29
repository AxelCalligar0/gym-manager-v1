import { db, formatDate, addMonths } from './db.js';
import { parseDateToUtcMs, getDaysDiff, computeMemberStatus } from './server.js';

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failed++;
  }
}

console.log('\n======================================================');
console.log('🧪 EJECUTANDO BATERÍA DE TESTS DEL SISTEMA DE ESTADOS');
console.log('======================================================\n');

// -------------------------------------------------------------------
// TEST 1: Suma de meses y desbordes de fin de mes (addMonths)
// -------------------------------------------------------------------
console.log('📌 Test Suite 1: Cálculo exacto de vencimientos (+1 mes):');
assert(addMonths('2026-01-31', 1) === '2026-02-28', '31 Enero 2026 + 1 mes debe ser 28 Feb (no bisiesto)');
assert(addMonths('2024-01-31', 1) === '2024-02-29', '31 Enero 2024 + 1 mes debe ser 29 Feb (bisiesto)');
assert(addMonths('2026-03-31', 1) === '2026-04-30', '31 Marzo 2026 + 1 mes debe ser 30 Abril (no salta a Mayo)');
assert(addMonths('2026-05-31', 1) === '2026-06-30', '31 Mayo 2026 + 1 mes debe ser 30 Junio (no salta a Julio)');
assert(addMonths('2026-08-31', 1) === '2026-09-30', '31 Agosto 2026 + 1 mes debe ser 30 Septiembre (no salta a Octubre)');
assert(addMonths('2026-10-31', 1) === '2026-11-30', '31 Octubre 2026 + 1 mes debe ser 30 Noviembre (no salta a Diciembre)');
assert(addMonths('2026-12-15', 1) === '2027-01-15', '15 Diciembre 2026 + 1 mes debe ser 15 Enero 2027 (cambio de año)');
assert(addMonths('2026-10-07', 1) === '2026-11-07', '07 Octubre 2026 + 1 mes debe ser 07 Noviembre 2026');

// -------------------------------------------------------------------
// TEST 2: Parsing seguro de fechas sin desfases de UTC/zona horaria
// -------------------------------------------------------------------
console.log('\n📌 Test Suite 2: Independencia de zona horaria (-03:00 / UTC):');
assert(formatDate('2026-10-07') === '2026-10-07', 'formatDate(YYYY-MM-DD) preserva exactamente el día 07');
assert(formatDate('2026-01-01') === '2026-01-01', 'formatDate con día 01 no retrocede al año anterior');

const baseDate = '2026-10-07';
assert(getDaysDiff('2026-10-07', baseDate) === 0, 'Día actual contra sí mismo es 0 días');
assert(getDaysDiff('2026-10-08', baseDate) === 1, 'Mañana contra hoy es exactamente 1 día');
assert(getDaysDiff('2026-10-06', baseDate) === -1, 'Ayer contra hoy es exactamente -1 día');
assert(getDaysDiff('2026-10-12', baseDate) === 5, 'En 5 días contra hoy es exactamente 5 días');
assert(getDaysDiff('2026-10-13', baseDate) === 6, 'En 6 días contra hoy es exactamente 6 días');
assert(getDaysDiff('2026-09-27', baseDate) === -10, 'Hace 10 días contra hoy es exactamente -10 días');

// -------------------------------------------------------------------
// TEST 3: Clasificación de estados (Vigente, Por Vencer, No Vigente, Sin Cuota)
// -------------------------------------------------------------------
console.log('\n📌 Test Suite 3: Clasificación de estados de cuota:');

// Caso: Sin pago
const sSinCuota = computeMemberStatus(null, baseDate);
assert(sSinCuota.status === 'SIN_CUOTA' && sSinCuota.isVigente === false, 'Sin pago -> SIN_CUOTA');

// Caso: Fecha corrupta o inválida
const sInvalido = computeMemberStatus({ due_date: 'fecha-invalida' }, baseDate);
assert(sInvalido.status === 'SIN_CUOTA' && sInvalido.isVigente === false, 'Fecha inválida nunca pasa como VIGENTE');

// Caso: Vencido hace 15 días
const sVencido15 = computeMemberStatus({ due_date: '2026-09-22', start_date: '2026-08-22' }, baseDate);
assert(sVencido15.status === 'NO_VIGENTE' && sVencido15.daysDiff === -15 && sVencido15.isVigente === false, 'Vencida hace 15 días -> NO_VIGENTE');

// Caso: Vencido ayer (-1 día)
const sVencidoAyer = computeMemberStatus({ due_date: '2026-10-06', start_date: '2026-09-06' }, baseDate);
assert(sVencidoAyer.status === 'NO_VIGENTE' && sVencidoAyer.daysDiff === -1 && sVencidoAyer.isVigente === false, 'Vencida ayer -> NO_VIGENTE');

// Caso: Vence HOY (0 días)
const sVenceHoy = computeMemberStatus({ due_date: '2026-10-07', start_date: '2026-09-07' }, baseDate);
assert(sVenceHoy.status === 'POR_VENCER' && sVenceHoy.daysDiff === 0 && sVenceHoy.isVigente === true, 'Vence hoy -> POR_VENCER (activo, vence hoy)');

// Caso: Vence en 1 día
const sVenceManana = computeMemberStatus({ due_date: '2026-10-08', start_date: '2026-09-08' }, baseDate);
assert(sVenceManana.status === 'POR_VENCER' && sVenceManana.daysDiff === 1 && sVenceManana.isVigente === true, 'Vence mañana -> POR_VENCER (1 día restante)');

// Caso: Vence en 5 días (límite superior de POR_VENCER)
const sVence5 = computeMemberStatus({ due_date: '2026-10-12', start_date: '2026-09-12' }, baseDate);
assert(sVence5.status === 'POR_VENCER' && sVence5.daysDiff === 5 && sVence5.isVigente === true, 'Vence en 5 días -> POR_VENCER');

// Caso: Vence en 6 días (primer día de VIGENTE pleno)
const sVence6 = computeMemberStatus({ due_date: '2026-10-13', start_date: '2026-09-13' }, baseDate);
assert(sVence6.status === 'VIGENTE' && sVence6.daysDiff === 6 && sVence6.isVigente === true, 'Vence en 6 días -> VIGENTE');

// Caso: Vence en 25 días
const sVence25 = computeMemberStatus({ due_date: '2026-11-01', start_date: '2026-10-01' }, baseDate);
assert(sVence25.status === 'VIGENTE' && sVence25.daysDiff === 25 && sVence25.isVigente === true, 'Vence en 25 días -> VIGENTE');

// Caso: Cuota que inicia en fecha futura (ej: pagó hoy pero para iniciar el 15/10)
const sFutura = computeMemberStatus({ due_date: '2026-11-15', start_date: '2026-10-15' }, baseDate);
assert(sFutura.status === 'VIGENTE' && sFutura.label.includes('Inicia en 8 días'), 'Cuota futura se reconoce como VIGENTE con fecha de inicio');

// -------------------------------------------------------------------
// TEST 4: Verificación de lógica de renovación (Renovación de cuota)
// -------------------------------------------------------------------
console.log('\n📌 Test Suite 4: Lógica de renovación sin pérdida de días:');

// Socio en estado POR_VENCER (vence el 10/10, renueva hoy 07/10)
const socioPorVencer = {
  status: 'POR_VENCER',
  is_vigente: true,
  latest_payment: { due_date: '2026-10-10' }
};

const hasActiveSub = (socioPorVencer.is_vigente || socioPorVencer.status === 'VIGENTE' || socioPorVencer.status === 'POR_VENCER') && socioPorVencer.latest_payment?.due_date;
assert(Boolean(hasActiveSub), 'Socio por vencer es reconocido como suscripción activa');

const fechaNuevaSocioPorVencer = hasActiveSub ? addMonths(socioPorVencer.latest_payment.due_date, 1) : addMonths('2026-10-07', 1);
assert(fechaNuevaSocioPorVencer === '2026-11-10', 'Renovación de socio por vencer extiende exactamente a 2026-11-10 (no pierde los 3 días restantes)');

// -------------------------------------------------------------------
// TEST 5: Integración con Base de Datos SQLite (Transiciones reales)
// -------------------------------------------------------------------
console.log('\n📌 Test Suite 5: Transiciones de estado reales en SQLite:');

// 1. Crear socio de prueba
const insMember = db.prepare('INSERT INTO members (name, phone) VALUES (?, ?)').run('Test Automation User', '+5491100000000');
const testMemberId = insMember.lastInsertRowid;

// Obtener status inicial (sin cuota)
const checkSinCuota = db.prepare(`
  SELECT p.* FROM payments p WHERE p.member_id = ? ORDER BY p.due_date DESC, p.id DESC LIMIT 1
`).get(testMemberId);
const st1 = computeMemberStatus(checkSinCuota);
assert(st1.status === 'SIN_CUOTA', 'Nuevo socio inicia con estado SIN_CUOTA');

// 2. Registrar cuota vencida (hace 10 días)
const dPast = '2026-08-25';
const dPastDue = '2026-09-25';
const insP1 = db.prepare(`
  INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date)
  VALUES (?, 1, 25000, 'Efectivo', ?, ?, ?)
`).run(testMemberId, dPast, dPast, dPastDue);

const checkVencido = db.prepare(`
  SELECT p.* FROM payments p WHERE p.member_id = ? ORDER BY p.due_date DESC, p.id DESC LIMIT 1
`).get(testMemberId);
const st2 = computeMemberStatus(checkVencido);
assert(st2.status === 'NO_VIGENTE' && st2.isVigente === false, 'Transición a NO_VIGENTE al registrar cuota vencida');

// 3. Renovar cuota (vigente hasta el mes próximo)
const todayStr = formatDate(new Date());
const nextMonthStr = addMonths(todayStr, 1);
db.prepare(`
  INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date)
  VALUES (?, 1, 25000, 'Efectivo', ?, ?, ?)
`).run(testMemberId, todayStr, todayStr, nextMonthStr);

const checkRenovado = db.prepare(`
  SELECT p.* FROM payments p WHERE p.member_id = ? ORDER BY p.due_date DESC, p.id DESC LIMIT 1
`).get(testMemberId);
const st3 = computeMemberStatus(checkRenovado);
assert(st3.status === 'VIGENTE' && st3.isVigente === true, 'Transición inmediata a VIGENTE al registrar pago de renovación');

// 4. Limpieza: Eliminar socio de prueba y sus pagos
db.prepare('DELETE FROM members WHERE id = ?').run(testMemberId);
const checkDeleted = db.prepare('SELECT id FROM members WHERE id = ?').get(testMemberId);
assert(checkDeleted === undefined, 'Limpieza exitosa del socio de prueba en la base de datos');

console.log('\n------------------------------------------------------');
console.log(`TOTAL RESULTADOS: ${passed} PASADOS | ${failed} FALLADOS`);
console.log('------------------------------------------------------\n');

if (failed > 0) {
  process.exit(1);
} else {
  console.log('🎉 TODOS LOS TESTS DE ESTADOS Y CÁLCULOS PASARON CORRECTAMENTE.');
}
