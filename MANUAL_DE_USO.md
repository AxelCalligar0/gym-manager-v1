# 🥋 MANUAL DE OPERACIONES Y USO DEL SISTEMA
## **MUSASHI GYM - SISTEMA DE GESTIÓN INTEGRAL DE SOCIOS Y CUOTAS**

---

## 📌 1. INTRODUCCIÓN Y PROPÓSITO

Bienvenido al **Manual Oficial de Operaciones de Musashi Gym**.  
Este sistema ha sido diseñado específicamente para optimizar la administración, cobranza y fidelización de socios en la recepción del gimnasio.

### Objetivos Clave de la Plataforma:
1. **Control de Vencimientos en Tiempo Real**: Saber en el acto quién está habilitado para entrenar y a quién se le venció la cuota.
2. **Cobranzas Flexibles y Rápidas**: Registro de pagos en menos de 10 segundos, admitiendo todos los medios de cobro modernos.
3. **Renovación Continua Justa**: Capacidad de renovar cuotas anticipadas sumando 1 mes exacto sin quitarle días al socio.
4. **Automatización de Cobranzas por WhatsApp**: Enviar avisos amables y personalizados con un solo clic.
5. **Auditoría y Arqueo Transparente**: Control exacto del dinero ingresado en el mes y comprobantes digitales para los alumnos.

---

## 🚀 2. INICIO RÁPIDO Y ACCESO AL SISTEMA

### 2.1. Puesta en Marcha
1. En la computadora de recepción, abre la terminal o consola de comandos en la carpeta del sistema.
2. Ejecuta el comando:
   ```bash
   npm start
   ```
3. Abre tu navegador web favorito (Google Chrome, Microsoft Edge, Firefox, Brave) en la dirección:
   👉 **http://localhost:3001**

> [!TIP]
> **Acceso desde el Celular o Tablet de Recepción:**  
> Si la tablet o el celular del recepcionista están conectados a la misma red Wi-Fi del gimnasio, puedes ingresar usando la dirección IP local de la computadora principal (por ejemplo: `http://192.168.1.50:3001`).

---

## 📊 3. PANEL DE CONTROL Y MÉTRICAS DIARIAS (KPIs)

En la parte superior de la pantalla encontrarás las tarjetas de estado general, que se actualizan de forma instantánea ante cualquier movimiento:

| Métrica | Descripción | Utilidad para Recepción |
| :--- | :--- | :--- |
| **Total Socios** | Cantidad total de alumnos registrados en la base de datos. | Conocer el tamaño de la comunidad del gimnasio. |
| **Cuotas Vigentes** 🟢 | Socios con cuota activa y más de 5 días de margen. | Alumnos al día con libre acceso a las instalaciones. |
| **Por Vencer** 🟡 | Socios cuya cuota expira en los próximos 5 días o vence hoy. | **Prioridad de recepción:** Avisarles al ingresar para que abonen antes del vencimiento. |
| **Vencidos / No Vigentes** 🔴 | Socios cuya fecha de vencimiento ya pasó, o alumnos sin cuota registrada. | **Gestión de cobranza:** Bloqueo de ingreso preventivo o reclamo de pago. |
| **Recaudación del Mes** 💵 | Sumatoria neta de pagos cobrados en el mes calendario actual. | Arqueo rápido de caja y control financiero. |

---

## 👥 4. GESTIÓN DE SOCIOS

### 4.1. Registrar un Nuevo Socio
1. Haz clic en el botón rojo superior **"+ Nuevo Socio"**.
2. Completa los datos en el formulario:
   - **Nombre y Apellido**: (Ej: *Marcos Maidana*)
   - **DNI**: Identificación oficial para evitar duplicados.
   - **Teléfono**: Indispensable para los recordatorios de WhatsApp (incluir código de área).
   - **Correo Electrónico**: Opcional, para envío de novedades.
3. Presiona **"Guardar Socio"**.
4. El socio aparecerá inmediatamente en la tabla con el estado ⚪ **Sin Cuota**.

### 4.2. Búsqueda Instantánea
- En la barra de búsqueda escribe cualquier dato:
  - Nombre (ej: *"Franco"*).
  - Número de DNI (ej: *"38123456"*).
  - Teléfono.
- La tabla filtra los resultados en tiempo real mientras escribes.

### 4.3. Modificar Datos de un Socio
- En la fila del alumno, pulsa el botón gris con el lápiz ✏️ (**Editar**).
- Modifica los datos necesarios y presiona **"Guardar Cambios"**.

---

## 💳 5. COBRO DE CUOTAS Y RENOVACIONES

El sistema opera con una duración estándar de **1 mes calendario**, gestionando de forma inteligente los meses de 28, 29, 30 y 31 días.

### 5.1. Registrar un Primer Pago o Cambio de Actividad
1. En la fila del socio, haz clic en el botón verde con el signo más 💵 (**Nuevo Pago**).
2. Selecciona los datos de la transacción:
   - **Actividad / Pase**: Elige entre Musculación, Boxeo, Spinning, CrossFit, Funcional, Yoga, etc. El sistema autocompletará el monto correspondiente.
   - **Monto ($)**: Puedes ajustarlo manualmente si aplica un descuento familiar o promoción especial.
   - **Medio de Pago**: 
     - 💵 *Efectivo*
     - 🏦 *Transferencia Bancaria*
     - 💳 *Tarjeta de Débito*
     - 💳 *Tarjeta de Crédito*
     - 📱 *Mercado Pago / Billetera Virtual*
   - **Fecha de Inicio**: Por defecto se selecciona el día de hoy.
   - **Fecha de Vencimiento**: Se autocalcula a 1 mes exacto (puedes ajustarla si el alumno solicita una fecha puntual).
3. Haz clic en **"Registrar Pago"**.
4. El estado del alumno pasará automáticamente a 🟢 **VIGENTE**.

---

### 5.2. ⚡ Renovación Rápida en 1 Clic (Lógica Inteligente)

Para agilizar la atención en recepción durante horas pico, cada socio cuenta con un botón verde con flechas circulares 🔄 (**Renovar Cuota**):

> [!IMPORTANT]
> **REGLA DE ORO DE RENOVACIÓN JUSTA:**
> - **Si el socio renueva antes de vencer (Estado Vigente o Por Vencer):**  
>   El sistema toma automáticamente la **fecha de vencimiento actual** y le suma **1 mes exacto a partir de ese día**.  
>   *Ejemplo:* Su cuota vence el 15 de Octubre y viene a pagar el 12 de Octubre. La nueva cuota vencerá el **15 de Noviembre**. **¡El alumno no pierde ni un solo día de su cuota anterior!**
> - **Si el socio viene vencido o atrasado:**  
>   La cuota iniciará a partir del día de pago (hoy) con vencimiento en 1 mes.

---

## 🧾 6. EMISIÓN DE COMPROBANTES Y RECIBOS DIGITALES

Para brindar seriedad y un comprobante verificable al socio:

1. Al finalizar un pago (o desde el historial), haz clic en el icono de recibo 🧾.
2. Se abrirá la ventana con el **Comprobante Oficial de Pago**:
   - Encabezado con marca Musashi Gym.
   - Número de Folio único (`#REC-XXXXXX`).
   - Nombre y DNI del alumno.
   - Actividad abonada, medio de pago e importe.
   - Período de vigencia cubierto (Desde - Hasta).
3. Opciones disponibles:
   - **Imprimir / Guardar PDF**: Abre el diálogo nativo de impresión para entregar en mano o guardar como archivo digital.
   - **Enviar por WhatsApp**: Redacta el recibo en texto con enlace directo.

---

## 📲 7. COBRANZAS AUTOMATIZADAS POR WHATSAPP

En la columna derecha de cada socio verás el icono verde de **WhatsApp** 💬:

1. Al hacer clic, el sistema detecta automáticamente el número y el estado del socio y abre WhatsApp Web o la App de WhatsApp con el mensaje personalizado correspondiente:

### Mensajes Tipo Preconfigurados:

* **Socio con Cuota Vencida (🔴 No Vigente):**
  > *"Hola [Nombre]! Te escribimos de Musashi Gym para recordarte que tu cuota de [Actividad] se encuentra vencida desde el día [Fecha]. ¿Querés que te pasemos los datos bancarios o te acercás a recepción para renovarla? ¡Te esperamos para seguir entrenando! 💪"*

* **Socio Próximo a Vencer (🟡 Por Vencer):**
  > *"Hola [Nombre]! Te escribimos de Musashi Gym para avisarte que tu cuota de [Actividad] está próxima a vencer (en X días). Podés abonarla por transferencia o en recepción para no interrumpir tu entrenamiento. ¡Muchas gracias! 🏋️"*

* **Socio al Día (🟢 Vigente):**
  > *"Hola [Nombre]! Te escribimos de Musashi Gym. Tu cuota actual de [Actividad] está vigente hasta el [Fecha]. ¡Que tengas un excelente entrenamiento! 🏋️‍♀️"*

---

## 🏷️ 8. ADMINISTRACIÓN DE PLANES Y TARIFAS

En el menú superior, haz clic en **"Planes y Precios"** 🏷️:

1. **Ajuste por Inflación o Nuevas Tarifas**:  
   Cambia el precio mensual de cualquier actividad y pulsa guardar.  
   *Nota de seguridad contable:* Cambiar el precio de un plan **no altera los pagos registrados en el pasado**, preservando la integridad del historial.
2. **Crear Nueva Disciplina**:  
   Agrega actividades como *Pilates*, *Jiu Jitsu*, *Pase Libre Total*, asignando su valor mensual de lista.
3. **Pausar o Eliminar Actividades**:  
   Desactiva las disciplinas que dejen de dictarse en el establecimiento.

---

## 💾 9. EXPORTACIÓN DE DATOS Y RESPALDOS (BACKUP)

### 9.1. Exportar a Excel (CSV)
- En la esquina superior derecha, presiona **"Exportar Excel"** 📥.
- Se descargará un archivo `.csv` compatible con Microsoft Excel y Google Sheets con la nómina completa de socios, teléfonos, actividades, fechas de vencimiento y saldos.

### 9.2. Copia de Seguridad Diaria de la Base de Datos
Todos los datos de socios, pagos y configuraciones se encuentran en un único archivo ultraligero:
📁 `backend/gym.db`

> [!TIP]
> **Recomendación de Seguridad:**
> Al cierre de caja de cada semana, copia el archivo `backend/gym.db` en un pendrive o súbelo a una carpeta de Google Drive / Dropbox. Para restaurar el sistema en otra computadora, basta con pegar ese archivo en la misma carpeta.

---

## ❓ 10. PREGUNTAS FRECUENTES (FAQ)

**1. ¿Qué pasa si se corta la luz o se apaga la computadora?**  
La base de datos SQLite almacena cada movimiento de forma instantánea en el disco (`WAL mode`). No se pierde ningún registro cargado. Al volver a encender la máquina y ejecutar `npm start`, el sistema estará tal cual quedó.

**2. ¿Cómo distingo los socios que pagan por transferencia bancaria?**  
Cada cuota muestra una etiqueta distintiva: morada para Transferencia 🏦, verde para Efectivo 💵, azul para Débito 💳, amarilla para Mercado Pago 📱.

**3. ¿Qué hago si cargué un pago por error?**  
Abre el **Historial de Pagos** del socio (icono de reloj ⏱️) y pulsa el botón rojo de papelera 🗑️ en el pago equivocado. El sistema recalculará la vigencia inmediatamente al estado anterior.
