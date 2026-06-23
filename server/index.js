// Backend de la interfaz, conectado a MySQL/MariaDB (XAMPP).
// Expone el CRUD de las tablas simples y dos endpoints que llaman a los
// procedimientos almacenados creados en la base.
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";

// Conexión a la base de XAMPP. Usamos 127.0.0.1 (TCP) en vez de "localhost"
// para evitar la lentitud del named pipe en Windows. root sin contraseña es
// la configuración por defecto de XAMPP.
const pool = mysql.createPool({
  host: "127.0.0.1",
  port: 3306,
  user: "root",
  password: "",
  database: "sqlecenario5",
  waitForConnections: true,
  connectionLimit: 5,
});

const app = express();
app.use(cors());
app.use(express.json());

// Tablas permitidas para el CRUD. Solo estas se pueden tocar desde la API
// (la lista blanca evita inyección a través del nombre de tabla/columna).
const TABLES = {
  Ciudadano: {
    pk: "id_ciudadano",
    cols: ["id_ciudadano", "nombre", "direccion", "telefono"],
  },
  Encargado: {
    pk: "id_encargado",
    cols: ["id_encargado", "nombre", "cargo"],
  },
  Material: {
    pk: "id_material",
    cols: ["id_material", "nombre_material", "tipo_material"],
  },
};

function getTable(req, res, next) {
  const cfg = TABLES[req.params.table];
  if (!cfg) return res.status(404).json({ error: "Tabla no permitida" });
  req.cfg = cfg;
  next();
}

// ---------- CRUD genérico ----------

// LISTAR
app.get("/api/:table", getTable, async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * FROM \`${req.params.table}\``);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// CREAR
app.post("/api/:table", getTable, async (req, res) => {
  const { table } = req.params;
  const { cols } = req.cfg;
  try {
    const values = cols.map((c) => req.body[c] ?? null);
    const placeholders = cols.map(() => "?").join(", ");
    await pool.query(
      `INSERT INTO \`${table}\` (${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (${placeholders})`,
      values
    );
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// ACTUALIZAR
app.put("/api/:table/:id", getTable, async (req, res) => {
  const { table, id } = req.params;
  const { pk, cols } = req.cfg;
  try {
    const editable = cols.filter((c) => c !== pk); // la PK no se cambia
    const setClause = editable.map((c) => `\`${c}\` = ?`).join(", ");
    const values = editable.map((c) => req.body[c] ?? null);
    const [result] = await pool.query(
      `UPDATE \`${table}\` SET ${setClause} WHERE \`${pk}\` = ?`,
      [...values, id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Registro no encontrado" });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// ELIMINAR
app.delete("/api/:table/:id", getTable, async (req, res) => {
  const { table, id } = req.params;
  const { pk } = req.cfg;
  try {
    const [result] = await pool.query(
      `DELETE FROM \`${table}\` WHERE \`${pk}\` = ?`,
      [id]
    );
    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Registro no encontrado" });
    res.json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// ---------- Datos auxiliares para los formularios de procedimientos ----------

// Lista de puntos de recolección (para el desplegable de "registrar entrega").
app.get("/api/aux/puntos", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id_punto, nombre_punto FROM Punto_Recoleccion"
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------- Procedimientos almacenados ----------

// Llama a sp_registrar_entrega: inserta una Entrega + su Detalle de forma atómica.
app.post("/api/sp/registrar-entrega", async (req, res) => {
  const b = req.body;
  try {
    await pool.query("CALL sp_registrar_entrega(?, ?, ?, ?, ?, ?, ?)", [
      b.id_entrega,
      b.fecha,
      b.id_ciudadano,
      b.id_punto,
      b.id_detalle,
      b.id_material,
      b.cantidad,
    ]);
    res.status(201).json({ ok: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Llama a sp_total_por_ciudadano: reporte de material entregado por un ciudadano.
app.get("/api/sp/total-por-ciudadano/:id", async (req, res) => {
  try {
    // Un CALL devuelve un arreglo de result sets; el primero trae las filas.
    const [results] = await pool.query("CALL sp_total_por_ciudadano(?)", [
      req.params.id,
    ]);
    res.json(results[0] ?? []);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`API lista en http://localhost:${PORT}`);
  console.log("Conectada a MySQL: sqlecenario5 @ 127.0.0.1:3306");
});
