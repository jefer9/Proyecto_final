# CRUD sqlecenario5 (React + MySQL)

Interfaz web para administrar las tablas **Ciudadano**, **Encargado** y
**Material** de la base `sqlecenario5` en MySQL/MariaDB (XAMPP), y para ejecutar
los **procedimientos almacenados** `sp_registrar_entrega` y
`sp_total_por_ciudadano`.

## ¿Cómo está armado?

- **MySQL (XAMPP)** → base `sqlecenario5` con las 6 tablas y los procedimientos.
- **`server/`** → backend en Node + Express que se conecta a MySQL (`mysql2`) y
  expone una API REST. Corre en `http://localhost:3001`.
- **`client/`** → frontend en React (Vite). Corre en `http://localhost:5173` y
  consume la API. Las llamadas a `/api` se reenvían al backend automáticamente.

```
Navegador (React) ──HTTP──> Express ──(mysql2)──> MySQL sqlecenario5
```

> **Importante:** XAMPP debe estar corriendo (Apache no hace falta, pero **MySQL sí**)
> antes de arrancar el backend. La conexión usa `127.0.0.1:3306`, usuario `root`
> sin contraseña (config por defecto de XAMPP). Si cambiaste eso, edítalo en
> `server/index.js`.

## Scripts SQL incluidos

- **`mysql_sqlecenario5.sql`** → crea la base, las 6 tablas y los datos.
- **`mysql_procedimientos.sql`** → crea los 2 procedimientos almacenados.

Se importan desde phpMyAdmin (pestaña *Importar*) o por consola.

## Instalación (una sola vez)

```bash
npm install                # instala 'concurrently' en la raíz
npm run install:all        # instala las dependencias de server y client
```

## Ejecutar

```bash
npm run dev
```

Esto levanta el backend y el frontend a la vez. Luego abre:

👉 **http://localhost:5173**

> Si prefieres dos terminales: `npm run server` en una y `npm run client` en otra.

## Uso

- Pestañas arriba para cambiar entre Ciudadanos, Encargados y Materiales.
- Formulario para **agregar** (escribe el ID a mano, es la clave primaria).
- Botón **Editar** en cada fila para modificar (el ID no se puede cambiar).
- Botón **Eliminar** para borrar.

Todos los cambios se guardan directamente en `data/sqlecenario5.db`.
