# Quenzo.app Frontend

Frontend de **Quenzo.app**, una aplicación de finanzas personales para controlar ingresos y gastos con una UX móvil-first.

## Implementado en esta base

- Estética **glassmorphism** con soporte de modo claro/oscuro.
- Header fijo con acciones rápidas (moneda, tema, notificaciones, perfil).
- Bottom nav móvil con 5 espacios y botón central de acción.
- Vistas principales:
  - Dashboard (balance, tarjetas ingreso/gasto, transacciones recientes).
  - Transacciones (filtros, tabla en desktop, tarjetas en móvil).
  - Estadísticas (tendencia y distribución por categoría).
  - Categorías (jerarquía colapsable y CRUD básico local).
- Sheet inferior para crear transacciones con **optimistic UI**.
- Persistencia local para tema y moneda (`localStorage`).

## Ejecutar local

```bash
python3 -m http.server 4173
```

Luego abre `http://localhost:4173`.
