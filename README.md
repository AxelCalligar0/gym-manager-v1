# 🥋 Musashi Gym - FitControl WebApp

Aplicación web integral para la gestión de socios, cuotas mensuales por actividad, medios de pago y seguimiento en tiempo real del estado de vigencia de las membresías.

> 📖 **Documentación Disponible:**
> - [Manual de Operaciones y Uso](MANUAL_DE_USO.md): Guía práctica para recepción y administración.
> - [Informe de Calidad y Conformidad ISO (25010 / 29119)](INFORME_CONFORMIDAD_ISO_25010_29119.md): Auditoría técnica formal con 100% de casos de prueba superados.

---

## 🚀 Características Principales

### 1. 📋 Traqueo de Socios y Cuotas
- **Nombre, DNI, Teléfono y Correo** de cada socio.
- **Cuota General o por Actividad**: Soporta pase general del gimnasio (musculación) o actividades específicas (CrossFit, Spinning, Boxeo, Funcional, Yoga, etc.), cada una con su precio mensual independiente.
- **Duración estándar de 1 mes**: Al registrar o renovar una cuota, el sistema calcula automáticamente la fecha de vencimiento sumando exactamente un mes a la fecha de inicio.

### 2. 💳 Medios de Pago Soportados
Registro y desglose contable de pagos con insignias visuales e iconos distintivos:
- 💵 **Efectivo**
- 🏦 **Transferencia Bancaria**
- 💳 **Tarjeta de Débito**
- 💳 **Tarjeta de Crédito**
- 📱 **Mercado Pago / Billeteras Virtuales**

### 3. 🟢🟡🔴 Control de Vigencia en Tiempo Real
El sistema clasifica automáticamente a cada socio calculando los días restantes respecto a la fecha actual:
- 🟢 **Vigente**: Cuota activa con más de 5 días de validez restante (muestra los días que quedan).
- 🟡 **Por Vencer**: Cuota próxima a caducar en 5 días o menos, o que vence hoy (alerta preventiva para renovar a tiempo).
- 🔴 **No Vigente / Vencida**: Cuota vencida (muestra cuántos días lleva de retraso para gestión de cobro).
- ⚪ **Sin Cuota**: Socios registrados que aún no tienen cuotas cargadas.

### 4. ⚡ Acciones Rápidas y Productividad
- **Renovar en 1 Clic**: Botón directo en cada socio para renovar su última actividad con las fechas y montos calculados.
- **Recordatorios por WhatsApp**: Con un solo clic se abre una conversación de WhatsApp con un mensaje redactado automáticamente según el estado del socio (aviso de vencimiento próximo o reclamo cordial de cuota vencida).
- **Comprobante Digital de Pago**: Genera un recibo con número de folio, detalles del pago y período de cobertura, listo para imprimir o enviar por WhatsApp.
- **Administrador de Planes y Precios**: Permite agregar nuevas disciplinas y ajustar tarifas mensuales en cualquier momento.
- **Exportación a CSV / Excel**: Descarga de toda la base de socios y cuotas para conciliación y contabilidad.

---

## 🛠️ Stack Tecnológico (100% JavaScript)

- **Frontend**:
  - React 19 + Vite 8
  - Tailwind CSS v4 para un diseño moderno, atlético y adaptable a celulares/tablets/PC.
  - Lucide React para iconografía.
- **Backend**:
  - Node.js (v24) + Express.
  - `node:sqlite`: Módulo SQLite nativo integrado de Node.js (cero dependencias nativas o problemas de compilación en Windows).
  - Almacenamiento local y relacional persistente en `backend/gym.db`.

---

## 💻 Instrucciones para Ejecutar

### Opción 1: Ejecución Lista para Usar (Todo en uno)
En la carpeta raíz del proyecto (`gym-manager`):
```bash
npm start
```
Abre tu navegador en:
👉 **http://localhost:3001**

El servidor de Express sirve tanto la API REST como la aplicación web compilada.

---

### Opción 2: Modo Desarrollo con Hot-Reload
Si deseas realizar modificaciones al código en caliente:

1. **Iniciar el Backend**:
   ```bash
   npm run dev:backend
   ```
   *(Corre en http://localhost:3001)*

2. **En otra terminal, iniciar el Frontend (Vite)**:
   ```bash
   npm run dev:frontend
   ```
   *(Corre en http://localhost:5173 con proxy automático a la API)*

---

### Opción 3: Ejecutar la Batería de Pruebas ISO (25010 / 29119)
Para ejecutar la auditoría automatizada en 3 niveles (Unidad, Integración y Validación):
```bash
npm test
```
Ejecuta los 36 casos de prueba con verificación estricta de fechas, persistencia SQLite y reglas de negocio.

---

## 📂 Estructura del Proyecto

```text
gym-manager/
├── backend/
│   ├── db.js             # Base de datos SQLite, esquema e inicialización
│   ├── server.js         # API RESTful Express y lógica de negocio
│   ├── full-audit.js     # Suite de 36 pruebas automatizadas (ISO 29119)
│   ├── gym.db            # Archivo de base de datos SQLite (persistente)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Navbar, Tablas, Badges, Modales de pago y socios
│   │   ├── utils/        # Funciones de fechas, monedas y WhatsApp
│   │   ├── App.jsx       # Componente principal con filtros reactivos
│   │   └── index.css     # Estilos Tailwind CSS v4
│   ├── dist/             # Build de producción optimizado
│   ├── vite.config.js    # Configuración de Vite y proxy /api
│   └── package.json
├── MANUAL_DE_USO.md      # Manual operativo para el personal del gimnasio
├── INFORME_CONFORMIDAD_ISO_25010_29119.md # Certificación técnica de calidad y pruebas
├── package.json          # Scripts raíz
└── README.md
```
