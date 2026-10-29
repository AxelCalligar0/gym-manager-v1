/**
 * Utilidades de formateo para la interfaz de usuario de FitControl.
 * Diseñado conforme a buenas prácticas de software para representación de datos.
 */

/**
 * Formatea un importe numérico al estándar de moneda local argentina (ARS).
 * Sin decimales innecesarios, con separadores de miles adecuados.
 * 
 * @param {number|null|undefined} amount - Valor numérico a formatear.
 * @returns {string} Cadena formateada (ej: '$ 25.000' o '$25.000').
 * @example
 * formatCurrency(25000) // '$ 25.000'
 */
export function formatCurrency(amount) {
  if (amount === undefined || amount === null) return '$0';
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Convierte una fecha en formato ISO 'YYYY-MM-DD' a formato visual legible 'DD/MM/AAAA'.
 * Extrae los componentes de la fecha mediante expresión regular para garantizar
 * que no se produzcan saltos de fecha por desfasaje de zona horaria del navegador.
 * 
 * @param {string} dateStr - Fecha en formato 'YYYY-MM-DD'.
 * @returns {string} Fecha formateada como 'DD/MM/AAAA' o '-' si no existe.
 * @example
 * formatDateDisplay('2026-10-09') // '09/10/2026'
 */
export function formatDateDisplay(dateStr) {
  if (!dateStr) return '-';
  const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return dateStr;
}

/**
 * Obtiene la fecha actual del sistema del usuario formateada como 'YYYY-MM-DD',
 * lista para utilizar en inputs HTML de tipo `<input type="date">`.
 * 
 * @returns {string} Fecha de hoy en formato 'YYYY-MM-DD'.
 */
export function getTodayInput() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Suma exactamente un mes a una fecha base en formato 'YYYY-MM-DD', respetando
 * la cantidad real de días del mes de destino (calendario gregoriano).
 * 
 * Si el día del mes base supera la cantidad de días del mes objetivo (por ejemplo,
 * 31 de Enero + 1 mes), se ajusta automáticamente al último día de Febrero (28 o 29)
 * en lugar de desbordar a los primeros días de Marzo.
 * 
 * @param {string} dateStr - Fecha base en formato 'YYYY-MM-DD'.
 * @returns {string} Nueva fecha sumando 1 mes en formato 'YYYY-MM-DD'.
 * @example
 * addOneMonth('2026-01-31') // '2026-02-28'
 * addOneMonth('2026-03-31') // '2026-04-30'
 * addOneMonth('2026-10-09') // '2026-11-09'
 */
export function addOneMonth(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '';
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  let targetYear = parseInt(match[1], 10);
  let targetMonth = parseInt(match[2], 10) + 1;
  const day = parseInt(match[3], 10);

  if (targetMonth > 12) {
    targetYear += 1;
    targetMonth = 1;
  }

  // Último día del mes objetivo (año, mes, 0 da los días totales del mes)
  const daysInTarget = new Date(targetYear, targetMonth, 0).getDate();
  const targetDay = Math.min(day, daysInTarget);

  const yStr = String(targetYear).padStart(4, '0');
  const mStr = String(targetMonth).padStart(2, '0');
  const dStr = String(targetDay).padStart(2, '0');
  return `${yStr}-${mStr}-${dStr}`;
}
