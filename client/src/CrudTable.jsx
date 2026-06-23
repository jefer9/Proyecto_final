import { useEffect, useState } from "react";
import { api } from "./api.js";

// Componente genérico que sirve para cualquier tabla descrita en config.js.
// Muestra la lista, un formulario para crear/editar, y botones de borrar.
export default function CrudTable({ config }) {
  const { name, label, pk, fields } = config;

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(emptyForm(fields));
  const [editingId, setEditingId] = useState(null); // null = estamos creando
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function emptyForm(fields) {
    return Object.fromEntries(fields.map((f) => [f.key, ""]));
  }

  // Carga la lista desde el backend.
  async function load() {
    setLoading(true);
    try {
      setRows(await api.list(name));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [name]);

  function changeField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm(fields));
    setEditingId(null);
    setError("");
  }

  // Guardar: crea si estamos en modo nuevo, o actualiza si estamos editando.
  async function save(e) {
    e.preventDefault();
    try {
      if (editingId === null) {
        await api.create(name, form);
      } else {
        await api.update(name, editingId, form);
      }
      resetForm();
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  // Cargar una fila en el formulario para editarla.
  function startEdit(row) {
    setForm({ ...row });
    setEditingId(row[pk]);
    setError("");
  }

  async function remove(id) {
    if (!confirm(`¿Eliminar el registro ${id}?`)) return;
    try {
      await api.remove(name, id);
      // Si estábamos editando justo ese, limpiamos el formulario.
      if (editingId === id) resetForm();
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="crud">
      <form className="card form" onSubmit={save}>
        <h2>{editingId === null ? `Nuevo en ${label}` : `Editar ${editingId}`}</h2>
        <div className="fields">
          {fields.map((f) => {
            const isPk = f.key === pk;
            return (
              <label key={f.key} className="field">
                <span>
                  {f.label}
                  {isPk && " (clave)"}
                </span>
                <input
                  value={form[f.key] ?? ""}
                  onChange={(e) => changeField(f.key, e.target.value)}
                  // La clave primaria no se puede cambiar al editar.
                  disabled={isPk && editingId !== null}
                  required={isPk}
                />
              </label>
            );
          })}
        </div>
        <div className="actions">
          <button type="submit" className="btn primary">
            {editingId === null ? "Agregar" : "Guardar cambios"}
          </button>
          {editingId !== null && (
            <button type="button" className="btn" onClick={resetForm}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && <p className="error">⚠️ {error}</p>}

      <div className="card">
        <h2>
          {label} <span className="count">({rows.length})</span>
        </h2>
        {loading ? (
          <p>Cargando…</p>
        ) : rows.length === 0 ? (
          <p>No hay registros todavía.</p>
        ) : (
          <table>
            <thead>
              <tr>
                {fields.map((f) => (
                  <th key={f.key}>{f.label}</th>
                ))}
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[pk]}>
                  {fields.map((f) => (
                    <td key={f.key}>{row[f.key]}</td>
                  ))}
                  <td className="row-actions">
                    <button className="btn small" onClick={() => startEdit(row)}>
                      Editar
                    </button>
                    <button
                      className="btn small danger"
                      onClick={() => remove(row[pk])}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
