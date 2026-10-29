import express from 'express';
import cors from 'cors';
import { db, formatDate, addMonths } from './db.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

/**
 * Convierte una cadena de fecha 'YYYY-MM-DD' en su marca de tiempo en milisegundos en UTC (a medianoche).
 * Garantiza que dos fechas se comparen matemáticamente por días completos de 24 horas,
 * eliminando desfasajes causados por husos horarios locales (como UTC-3) o cambios de horario de verano.
 * 
 * @param {string} dateStr - Cadena de fecha en formato 'YYYY-MM-DD'.
 * @returns {number|null} Timestamp en milisegundos UTC, o null si la cadena es inválida.
 */
export function parseDateToUtcMs(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10) - 1; // 0-indexed para Date.UTC
  const day = parseInt(match[3], 10);
  return Date.UTC(year, month, day);
}

/**
 * Calcula la diferencia exacta en días naturales entre una fecha objetivo y una fecha base.
 * Fórmula: Math.round((targetDate - baseDate) / 86400000 ms).
 * 
 * @param {string} targetDateStr - Fecha objetivo a evaluar (ej: fecha de vencimiento).
 * @param {string} [baseDateStr=null] - Fecha base de comparación (por defecto el día actual).
 * @returns {number|null} Diferencia en días enteros (positivo = días restantes, negativo = días de retraso), o null si es inválida.
 * @example
 * getDaysDiff('2026-10-15', '2026-10-10') // 5
 * getDaysDiff('2026-10-05', '2026-10-10') // -5
 */
export function getDaysDiff(targetDateStr, baseDateStr = null) {
  const targetMs = parseDateToUtcMs(targetDateStr);
  if (targetMs === null) return null;

  let baseMs;
  if (baseDateStr) {
    baseMs = parseDateToUtcMs(baseDateStr);
  } else {
    const now = new Date();
    baseMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (baseMs === null) return null;

  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((targetMs - baseMs) / msPerDay);
}

/**
 * @typedef {Object} MemberStatus
 * @property {'VIGENTE'|'POR_VENCER'|'NO_VIGENTE'|'SIN_CUOTA'} status - Código único del estado.
 * @property {string} label - Texto legible para la interfaz de usuario.
 * @property {'emerald'|'amber'|'red'|'gray'} color - Color semántico asignado al estado.
 * @property {number|null} daysDiff - Días restantes (positivo) o días de retraso (negativo).
 * @property {boolean} isVigente - Verdadero si el socio tiene acceso habilitado al gimnasio.
 */

/**
 * Evalúa el estado de membresía de un socio a partir de su último pago registrado.
 * Implementa la máquina de estados de negocio del gimnasio:
 * - Sin pago o fecha inválida: SIN_CUOTA (inactivo).
 * - Fecha de inicio futura (start_date > hoy): VIGENTE (con aviso de inicio).
 * - Días restantes < 0: NO_VIGENTE (cuota vencida, cobro pendiente).
 * - Días restantes entre 0 y 5: POR_VENCER (alerta preventiva para renovar).
 * - Días restantes > 5: VIGENTE (activo y al día).
 * 
 * @param {Object|null} latestPayment - Registro del último pago del socio.
 * @param {string} [latestPayment.due_date] - Fecha de vencimiento.
 * @param {string} [latestPayment.start_date] - Fecha de inicio de la cuota.
 * @param {string} [baseDateStr=null] - Fecha base opcional para pruebas unitarias.
 * @returns {MemberStatus} Objeto con la clasificación completa del estado.
 */
export function computeMemberStatus(latestPayment, baseDateStr = null) {
  if (!latestPayment || !latestPayment.due_date) {
    return {
      status: 'SIN_CUOTA',
      label: 'Sin Cuota',
      color: 'gray',
      daysDiff: null,
      isVigente: false
    };
  }

  const daysDiff = getDaysDiff(latestPayment.due_date, baseDateStr);
  if (daysDiff === null || isNaN(daysDiff)) {
    return {
      status: 'SIN_CUOTA',
      label: 'Sin Cuota',
      color: 'gray',
      daysDiff: null,
      isVigente: false
    };
  }

  // Verificar si la cuota aún no comenzó (inicia en fecha futura)
  if (latestPayment.start_date) {
    const startDiff = getDaysDiff(latestPayment.start_date, baseDateStr);
    if (startDiff !== null && startDiff > 0) {
      return {
        status: 'VIGENTE',
        label: `Inicia en ${startDiff} ${startDiff === 1 ? 'día' : 'días'}`,
        color: 'emerald',
        daysDiff,
        isVigente: true
      };
    }
  }

  if (daysDiff < 0) {
    const absDays = Math.abs(daysDiff);
    return {
      status: 'NO_VIGENTE',
      label: `Vencida (${absDays} ${absDays === 1 ? 'día' : 'días'})`,
      color: 'red',
      daysDiff,
      isVigente: false
    };
  } else if (daysDiff <= 5) {
    return {
      status: 'POR_VENCER',
      label: daysDiff === 0 ? 'Vence hoy' : `Por vencer (${daysDiff} ${daysDiff === 1 ? 'día' : 'días'})`,
      color: 'amber',
      daysDiff,
      isVigente: true
    };
  } else {
    return {
      status: 'VIGENTE',
      label: `Vigente (${daysDiff} días)`,
      color: 'emerald',
      daysDiff,
      isVigente: true
    };
  }
}

// -------------------------------------------------------------
// ENDPOINTS DE ACTIVIDADES
// -------------------------------------------------------------
app.get('/api/activities', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM activities WHERE active = 1 ORDER BY name ASC');
    const activities = stmt.all();
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/activities', (req, res) => {
  try {
    const { name, price, description, color } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Nombre y precio son requeridos' });
    }
    const stmt = db.prepare(`
      INSERT INTO activities (name, price, description, color, active)
      VALUES (?, ?, ?, ?, 1)
    `);
    const result = stmt.run(name, Number(price), description || '', color || 'emerald');
    const created = db.prepare('SELECT * FROM activities WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/activities/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, description, color } = req.body;
    const stmt = db.prepare(`
      UPDATE activities 
      SET name = COALESCE(?, name),
          price = COALESCE(?, price),
          description = COALESCE(?, description),
          color = COALESCE(?, color)
      WHERE id = ?
    `);
    stmt.run(name, price !== undefined ? Number(price) : null, description, color, id);
    const updated = db.prepare('SELECT * FROM activities WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/activities/:id', (req, res) => {
  try {
    const { id } = req.params;
    // Marcamos como inactiva para preservar histórico de pagos
    db.prepare('UPDATE activities SET active = 0 WHERE id = ?').run(id);
    res.json({ success: true, message: 'Actividad desactivada' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// ENDPOINTS DE SOCIOS
// -------------------------------------------------------------
app.get('/api/members', (req, res) => {
  try {
    const membersStmt = db.prepare('SELECT * FROM members ORDER BY name ASC');
    const members = membersStmt.all();

    // Obtener el último pago de cada socio
    const latestPaymentStmt = db.prepare(`
      SELECT p.*, a.name as activity_name, a.color as activity_color
      FROM payments p
      LEFT JOIN activities a ON p.activity_id = a.id
      WHERE p.member_id = ?
      ORDER BY p.due_date DESC, p.id DESC
      LIMIT 1
    `);

    const enrichedMembers = members.map(m => {
      const latestPayment = latestPaymentStmt.get(m.id) || null;
      const statusInfo = computeMemberStatus(latestPayment);

      return {
        ...m,
        latest_payment: latestPayment,
        status: statusInfo.status,
        status_label: statusInfo.label,
        status_color: statusInfo.color,
        days_diff: statusInfo.daysDiff,
        is_vigente: statusInfo.isVigente
      };
    });

    res.json(enrichedMembers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/members/:id', (req, res) => {
  try {
    const { id } = req.params;
    const member = db.prepare('SELECT * FROM members WHERE id = ?').get(id);
    if (!member) {
      return res.status(404).json({ error: 'Socio no encontrado' });
    }

    const paymentsStmt = db.prepare(`
      SELECT p.*, a.name as activity_name, a.color as activity_color
      FROM payments p
      LEFT JOIN activities a ON p.activity_id = a.id
      WHERE p.member_id = ?
      ORDER BY p.payment_date DESC, p.id DESC
    `);
    const payments = paymentsStmt.all();
    const latestPayment = payments[0] || null;
    const statusInfo = computeMemberStatus(latestPayment);

    res.json({
      ...member,
      payments,
      latest_payment: latestPayment,
      status: statusInfo.status,
      status_label: statusInfo.label,
      status_color: statusInfo.color,
      days_diff: statusInfo.daysDiff,
      is_vigente: statusInfo.isVigente
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/members', (req, res) => {
  try {
    const { name, dni, phone, email, notes, initial_payment } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'El nombre es obligatorio' });
    }

    const insertStmt = db.prepare(`
      INSERT INTO members (name, dni, phone, email, notes)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = insertStmt.run(name.trim(), dni || '', phone || '', email || '', notes || '');
    const memberId = result.lastInsertRowid;

    // Si incluyó pago inicial opcional
    if (initial_payment && initial_payment.activity_id) {
      const todayStr = formatDate(new Date());
      const pDate = initial_payment.payment_date || todayStr;
      const sDate = initial_payment.start_date || pDate;
      const dDate = initial_payment.due_date || addMonths(sDate, 1);

      db.prepare(`
        INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        memberId,
        initial_payment.activity_id,
        Number(initial_payment.amount),
        initial_payment.payment_method || 'Efectivo',
        pDate,
        sDate,
        dDate,
        initial_payment.notes || 'Pago inicial al registrarse'
      );
    }

    const created = db.prepare('SELECT * FROM members WHERE id = ?').get(memberId);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/members/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, dni, phone, email, notes } = req.body;
    db.prepare(`
      UPDATE members
      SET name = COALESCE(?, name),
          dni = COALESCE(?, dni),
          phone = COALESCE(?, phone),
          email = COALESCE(?, email),
          notes = COALESCE(?, notes)
      WHERE id = ?
    `).run(name, dni, phone, email, notes, id);

    const updated = db.prepare('SELECT * FROM members WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/members/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM members WHERE id = ?').run(id);
    res.json({ success: true, message: 'Socio eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// ENDPOINTS DE PAGOS Y CUOTAS
// -------------------------------------------------------------
app.get('/api/payments', (req, res) => {
  try {
    const { member_id, method, activity_id } = req.query;
    let query = `
      SELECT p.*, m.name as member_name, m.phone as member_phone, a.name as activity_name, a.color as activity_color
      FROM payments p
      JOIN members m ON p.member_id = m.id
      JOIN activities a ON p.activity_id = a.id
      WHERE 1=1
    `;
    const params = [];

    if (member_id) {
      query += ' AND p.member_id = ?';
      params.push(member_id);
    }
    if (method) {
      query += ' AND p.payment_method = ?';
      params.push(method);
    }
    if (activity_id) {
      query += ' AND p.activity_id = ?';
      params.push(activity_id);
    }

    query += ' ORDER BY p.payment_date DESC, p.id DESC';

    const payments = db.prepare(query).all(...params);
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/payments', (req, res) => {
  try {
    const { member_id, activity_id, amount, payment_method, payment_date, start_date, due_date, notes } = req.body;

    if (!member_id || !activity_id || amount === undefined || !payment_method) {
      return res.status(400).json({ error: 'Faltan datos obligatorios para registrar el pago' });
    }

    const todayStr = formatDate(new Date());
    const pDate = payment_date || todayStr;
    const sDate = start_date || pDate;
    // Si no viene fecha de vencimiento explícita, se calcula automáticamente sumando exactamente 1 mes
    const dDate = due_date || addMonths(sDate, 1);

    const stmt = db.prepare(`
      INSERT INTO payments (member_id, activity_id, amount, payment_method, payment_date, start_date, due_date, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      member_id,
      activity_id,
      Number(amount),
      payment_method,
      pDate,
      sDate,
      dDate,
      notes || ''
    );

    const createdPayment = db.prepare(`
      SELECT p.*, m.name as member_name, m.phone as member_phone, a.name as activity_name
      FROM payments p
      JOIN members m ON p.member_id = m.id
      JOIN activities a ON p.activity_id = a.id
      WHERE p.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(createdPayment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/payments/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM payments WHERE id = ?').run(id);
    res.json({ success: true, message: 'Pago eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------------
// ENDPOINTS DE ESTADÍSTICAS Y MÉTRICAS
// -------------------------------------------------------------
app.get('/api/stats', (req, res) => {
  try {
    const membersStmt = db.prepare('SELECT id FROM members');
    const members = membersStmt.all();

    const latestPaymentStmt = db.prepare(`
      SELECT due_date, start_date
      FROM payments
      WHERE member_id = ?
      ORDER BY due_date DESC, id DESC
      LIMIT 1
    `);

    let vigentes = 0;
    let porVencer = 0;
    let noVigentes = 0;
    let sinCuota = 0;

    for (const m of members) {
      const lp = latestPaymentStmt.get(m.id);
      const statusInfo = computeMemberStatus(lp);
      if (statusInfo.status === 'VIGENTE') vigentes++;
      else if (statusInfo.status === 'POR_VENCER') porVencer++;
      else if (statusInfo.status === 'NO_VIGENTE') noVigentes++;
      else sinCuota++;
    }

    // Recaudación mensual (mes actual)
    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    const monthlyIncomeStmt = db.prepare(`
      SELECT SUM(amount) as total
      FROM payments
      WHERE payment_date LIKE ?
    `);
    const monthlyIncome = monthlyIncomeStmt.get(`${currentMonthPrefix}%`).total || 0;

    // Desglose por método de pago este mes
    const methodsStmt = db.prepare(`
      SELECT payment_method, COUNT(*) as count, SUM(amount) as total
      FROM payments
      WHERE payment_date LIKE ?
      GROUP BY payment_method
      ORDER BY total DESC
    `);
    const incomeByMethod = methodsStmt.all(`${currentMonthPrefix}%`);

    // Desglose por actividad
    const activitiesStmt = db.prepare(`
      SELECT a.name as activity_name, a.color, COUNT(p.id) as payment_count, SUM(p.amount) as total
      FROM activities a
      LEFT JOIN payments p ON p.activity_id = a.id AND p.payment_date LIKE ?
      WHERE a.active = 1
      GROUP BY a.id
      ORDER BY total DESC
    `);
    const activityBreakdown = activitiesStmt.all(`${currentMonthPrefix}%`);

    res.json({
      total_members: members.length,
      vigentes,
      por_vencer: porVencer,
      no_vigentes: noVigentes,
      sin_cuota: sinCuota,
      total_no_vigentes: noVigentes + sinCuota,
      total_activos: vigentes + porVencer,
      monthly_income: monthlyIncome,
      current_month: currentMonthPrefix,
      income_by_method: incomeByMethod,
      activity_breakdown: activityBreakdown
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Servir frontend compilado si existe
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDist = path.join(__dirname, '../frontend/dist');

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

const isMain = process.argv[1] && (process.argv[1].endsWith('server.js') || process.argv[1].endsWith('server'));
if (isMain) {
  app.listen(PORT, () => {
    console.log(`Servidor Gym Manager corriendo en http://localhost:${PORT}`);
  });
}

export default app;
