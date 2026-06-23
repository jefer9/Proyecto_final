import { useEffect, useState } from "react";
import { api } from "./api.js";

// Pantalla que usa los dos procedimientos almacenados de la base:
//  - sp_registrar_entrega  (formulario para registrar una entrega + detalle)
//  - sp_total_por_ciudadano (reporte por ciudadano)
export default function Procedures() {
  // Datos para llenar los desplegables (ciudadanos, puntos, materiales).
  const [ciudadanos, setCiudadanos] = useState([]);
  const [puntos, setPuntos] = useState([]);
  const [materiales, setMateriales] = useState([]);

  // --- Estado del formulario "registrar entrega" ---
  const [form, setForm] = useState({
    id_entrega: "",
    fecha: "",
    id_ciudadano: "",
    id_punto: "",
    id_detalle: "",
    id_material: "",
    cantidad: "",
  });
  const [msgEntrega, setMsgEntrega] = useState(null); // {tipo, texto}

  // --- Estado del reporte ---
  const [repCiudadano, setRepCiudadano] = useState("");
  const [reporte, setReporte] = useState(null);
  const [msgReporte, setMsgReporte] = useState("");

  // Carga los catálogos al abrir la pantalla.
  useEffect(() => {
    api.list("Ciudadano").then(setCiudadanos).catch(() => {});
    api.list("Material").then(setMateriales).catch(() => {});
    api.puntos().then(setPuntos).catch(() => {});
  }, []);

  function change(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function registrar(e) {
    e.preventDefault();
    setMsgEntrega(null);
    try {
      await api.registrarEntrega(form);
      setMsgEntrega({
        tipo: "ok",
        texto: `✅ Entrega ${form.id_entrega} registrada correctamente.`,
      });
      setForm({
        id_entrega: "",
        fecha: "",
        id_ciudadano: "",
        id_punto: "",
        id_detalle: "",
        id_material: "",
        cantidad: "",
      });
    } catch (err) {
      setMsgEntrega({ tipo: "error", texto: "⚠️ " + err.message });
    }
  }

  async function verReporte(e) {
    e.preventDefault();
    setMsgReporte("");
    setReporte(null);
    try {
      const filas = await api.totalPorCiudadano(repCiudadano);
      setReporte(filas);
      if (filas.length === 0)
        setMsgReporte("Ese ciudadano no tiene entregas registradas.");
    } catch (err) {
      setMsgReporte("⚠️ " + err.message);
    }
  }

  return (
    <section className="crud">
      {/* ---------- Procedimiento 1: registrar entrega ---------- */}
      <form className="card form" onSubmit={registrar}>
        <h2>📦 Registrar entrega (sp_registrar_entrega)</h2>
        <p className="hint">
          Inserta una entrega y su detalle en una sola operación atómica.
        </p>
        <div className="fields">
          <label className="field">
            <span>ID Entrega</span>
            <input
              value={form.id_entrega}
              onChange={(e) => change("id_entrega", e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Fecha</span>
            <input
              type="date"
              value={form.fecha}
              onChange={(e) => change("fecha", e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Ciudadano</span>
            <select
              value={form.id_ciudadano}
              onChange={(e) => change("id_ciudadano", e.target.value)}
              required
            >
              <option value="">— elige —</option>
              {ciudadanos.map((c) => (
                <option key={c.id_ciudadano} value={c.id_ciudadano}>
                  {c.id_ciudadano} - {c.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Punto de recolección</span>
            <select
              value={form.id_punto}
              onChange={(e) => change("id_punto", e.target.value)}
              required
            >
              <option value="">— elige —</option>
              {puntos.map((p) => (
                <option key={p.id_punto} value={p.id_punto}>
                  {p.id_punto} - {p.nombre_punto}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>ID Detalle</span>
            <input
              value={form.id_detalle}
              onChange={(e) => change("id_detalle", e.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Material</span>
            <select
              value={form.id_material}
              onChange={(e) => change("id_material", e.target.value)}
              required
            >
              <option value="">— elige —</option>
              {materiales.map((m) => (
                <option key={m.id_material} value={m.id_material}>
                  {m.id_material} - {m.nombre_material}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Cantidad</span>
            <input
              type="number"
              step="0.01"
              value={form.cantidad}
              onChange={(e) => change("cantidad", e.target.value)}
              required
            />
          </label>
        </div>
        <div className="actions">
          <button type="submit" className="btn primary">
            Registrar entrega
          </button>
        </div>
        {msgEntrega && (
          <p className={msgEntrega.tipo === "ok" ? "ok-msg" : "error"}>
            {msgEntrega.texto}
          </p>
        )}
      </form>

      {/* ---------- Procedimiento 2: reporte por ciudadano ---------- */}
      <form className="card form" onSubmit={verReporte}>
        <h2>📊 Total por ciudadano (sp_total_por_ciudadano)</h2>
        <p className="hint">
          Muestra cuánto material ha entregado un ciudadano, por tipo.
        </p>
        <div className="fields">
          <label className="field">
            <span>Ciudadano</span>
            <select
              value={repCiudadano}
              onChange={(e) => setRepCiudadano(e.target.value)}
              required
            >
              <option value="">— elige —</option>
              {ciudadanos.map((c) => (
                <option key={c.id_ciudadano} value={c.id_ciudadano}>
                  {c.id_ciudadano} - {c.nombre}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="actions">
          <button type="submit" className="btn primary">
            Ver reporte
          </button>
        </div>
        {msgReporte && <p className="error">{msgReporte}</p>}
        {reporte && reporte.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Ciudadano</th>
                <th>Material</th>
                <th>Total entregado</th>
              </tr>
            </thead>
            <tbody>
              {reporte.map((r, i) => (
                <tr key={i}>
                  <td>{r.ciudadano}</td>
                  <td>{r.material}</td>
                  <td>{r.total_entregado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </form>
    </section>
  );
}
