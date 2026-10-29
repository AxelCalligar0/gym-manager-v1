import { formatDateDisplay } from './formatters.js';

/**
 * Limpia y normaliza una cadena de teléfono dejando únicamente dígitos numéricos.
 * 
 * @param {string|null|undefined} phone - Número telefónico en texto crudo (ej: "+54 9 11 1234-5678").
 * @returns {string} Dígitos numéricos limpios listos para URL de WhatsApp API (ej: "5491112345678").
 */
export function cleanPhoneNumber(phone) {
  if (!phone) return '';
  // Remover espacios, guiones, paréntesis y signos excepto números
  return phone.replace(/[^0-9]/g, '');
}

/**
 * Genera el cuerpo del mensaje de WhatsApp personalizado de acuerdo con el estado de cuota del socio.
 * 
 * @param {Object} member - Objeto socio con información de membresía y estado.
 * @param {string} member.name - Nombre completo del socio.
 * @param {string} member.status - Estado calculado ('VIGENTE', 'POR_VENCER', 'NO_VIGENTE', 'SIN_PAGOS').
 * @param {number} [member.days_diff] - Días restantes o transcurridos respecto al vencimiento.
 * @param {Object} [member.latest_payment] - Último pago registrado.
 * @param {string} [member.latest_payment.activity_name] - Nombre del plan o actividad.
 * @param {string} [member.latest_payment.due_date] - Fecha de vencimiento 'YYYY-MM-DD'.
 * @returns {string} Mensaje de texto formateado con formato Markdown para WhatsApp.
 */
export function generateWhatsAppMessage(member) {
  const name = member.name ? member.name.split(' ')[0] : 'Socio';
  const activity = member.latest_payment?.activity_name || 'Gimnasio';
  const dueDate = formatDateDisplay(member.latest_payment?.due_date);
  
  if (member.status === 'NO_VIGENTE') {
    return `Hola ${name}! Te escribimos del Gimnasio para recordarte que tu cuota de *${activity}* se encuentra *vencida* desde el día ${dueDate}. ¿Querés que te pasemos los datos bancarios o te acercás a recepción para renovarla? ¡Te esperamos para seguir entrenando! 💪`;
  }
  
  if (member.status === 'POR_VENCER') {
    const days = member.days_diff;
    const when = days === 0 ? 'hoy' : (days === 1 ? 'mañana' : `en ${days} días (${dueDate})`);
    return `Hola ${name}! Te escribimos del Gimnasio para avisarte que tu cuota de *${activity}* está próxima a vencer (${when}). Podés abonarla por transferencia o en recepción para no interrumpir tu entrenamiento. ¡Muchas gracias! 🏋️`;
  }
  
  return `Hola ${name}! Te escribimos del Gimnasio. Tu cuota actual de *${activity}* está vigente hasta el ${dueDate}. ¡Que tengas un excelente entrenamiento! 🏋️‍♀️`;
}

/**
 * Abre una ventana/pestaña hacia la API oficial de WhatsApp Web/App con el mensaje preformateado.
 * 
 * @param {Object} member - Objeto socio con teléfono y datos de membresía.
 */
export function openWhatsAppChat(member) {
  const cleanPhone = cleanPhoneNumber(member.phone);
  if (!cleanPhone) {
    alert('El socio no tiene un número de teléfono registrado.');
    return;
  }
  const text = encodeURIComponent(generateWhatsAppMessage(member));
  const url = `https://wa.me/${cleanPhone}?text=${text}`;
  window.open(url, '_blank');
}
