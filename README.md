# ConsumeWise — Plataforma ODS 12
## Producción y Consumo Responsables · Agenda 2030

---

## 📁 Estructura de archivos

```
ods12/
├── index.html          ← Pantalla de Login / Registro
├── dashboard.html      ← Panel principal (protegido por sesión)
├── css/
│   ├── auth.css        ← Estilos de autenticación
│   └── dashboard.css   ← Estilos del dashboard
└── js/
    ├── auth.js         ← Lógica de login, registro y sesiones
    └── dashboard.js    ← Calculadora, Tracker, Ranking, ODS
```

> **Stack:** HTML5 + CSS3 + JavaScript Vanilla + Chart.js (CDN)  
> **Base de datos:** localStorage del navegador (100% frontend, cero configuración)

---

## 🚀 Cómo ejecutarlo localmente

### Opción A — Extensión VS Code "Live Server" (recomendada)
1. Abre la carpeta `ods12/` en VS Code.
2. Haz clic derecho en `index.html` → **"Open with Live Server"**.
3. Se abrirá automáticamente en `http://127.0.0.1:5500/index.html`.

### Opción B — Servidor Python (sin instalación extra)
```bash
cd ods12
python -m http.server 8080
```
Luego abre: `http://localhost:8080`

### Opción C — Node.js con `npx serve`
```bash
npx serve ods12
```
Luego abre la URL que aparece en consola.

### ⚠️ No abrir directamente como archivo (`file://`)
Los navegadores modernos bloquean ciertas APIs con el protocolo `file://`.
Usa siempre un servidor HTTP local (cualquiera de las 3 opciones anteriores).

---

## 🔑 Credenciales de demo

| Campo    | Valor              |
|----------|--------------------|
| Email    | `demo@ods12.com`   |
| Password | `Demo1234`         |

---

## ✨ Funcionalidades incluidas

### Autenticación
- Registro con validación completa (email, contraseña robusta, nombre)
- Login con verificación de credenciales hasheadas
- Sesiones persistentes con `localStorage`
- Protección de rutas (redirige al login si no hay sesión)
- Medidor de fortaleza de contraseña en tiempo real

### Dashboard
- Bienvenida personalizada con nombre del usuario
- Estadísticas en tiempo real: hábitos de hoy, puntos del mes, ranking, nivel
- Barra de progreso hacia meta mensual (300 pts)
- Gráfico de barras de hábitos de los últimos 7 días
- Acciones rápidas con navegación directa a herramientas

### Calculadora de Huella de Consumo
- 8 variables de entrada: desperdicio alimentario, carne, plásticos, ropa, energía, transporte, reciclaje, segunda mano
- Puntuación 0–100 con veredicto (Excelente / Bien / Alto impacto)
- Gráfico de dona animado con la puntuación total
- Gráfico radar por categoría (Chart.js)
- Barras de desglose por área (Alimentación, Consumo, Energía, Residuos)
- Recomendaciones personalizadas según puntos débiles

### Tracker de Hábitos
- 12 hábitos predefinidos con sistema de puntos
- Toggle visual tipo checklist
- Hábitos personalizados con categorización de puntos
- Historial mensual completo con timestamps
- Acumulación de puntos por sesión y entre sesiones

### Comunidad / Ranking
- Tabla de líderes con 10 usuarios simulados + el usuario real
- Posición personalizada con medalla (🥇🥈🥉)
- 3 barras de progreso vs. metas ONU 2030
- Actualización dinámica según los hábitos registrados

### Sección ODS 12
- 8 metas oficiales de la Agenda 2030 en tarjetas interactivas
- 4 datos estadísticos globales clave
- Banner informativo con descripción del objetivo

---

## 🎨 Decisiones de diseño

- **Tipografía:** DM Serif Display (títulos) + DM Sans (cuerpo) — Google Fonts
- **Paleta:** Verdes ODS (#388E3C, #1B5E20), tonos tierra (#A08060, #6D5A3C), crema (#FDFCF8)
- **Responsive:** Sidebar colapsable en móvil con hamburger menu
- **Animaciones:** Transiciones CSS suaves, Chart.js con animaciones de entrada
- **Accesibilidad:** Labels semánticos, contraste WCAG AA, focus visible

---

## 🔧 Escalabilidad futura

Para convertir este proyecto en una aplicación con backend real:

1. **Backend sugerido:** Node.js + Express + PostgreSQL  
   o **PHP + MySQL** (compatible con Wampserver/XAMPP)
2. Reemplazar `localStorage` por llamadas `fetch()` a una REST API
3. Las funciones `hashPw()`, `getUserData()`, `saveUserData()` ya están
   aisladas → fácil de sustituir por llamadas al servidor
4. Añadir JWT para manejo de tokens de sesión seguros

---

*Desarrollado como plataforma educativa para los Objetivos de Desarrollo Sostenible de la ONU — ODS 12*
