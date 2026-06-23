// Pequeño ayudante para hablar con el backend. Todas las rutas empiezan en
// "/api" y Vite las reenvía al servidor (ver vite.config.js).
const base = "/api";

async function handle(res) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Error en la petición");
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  list: (table) => fetch(`${base}/${table}`).then(handle),
  create: (table, body) =>
    fetch(`${base}/${table}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(handle),
  update: (table, id, body) =>
    fetch(`${base}/${table}/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(handle),
  remove: (table, id) =>
    fetch(`${base}/${table}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).then(handle),

  // --- Auxiliares y procedimientos almacenados ---
  puntos: () => fetch(`${base}/aux/puntos`).then(handle),
  registrarEntrega: (body) =>
    fetch(`${base}/sp/registrar-entrega`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(handle),
  totalPorCiudadano: (id) =>
    fetch(`${base}/sp/total-por-ciudadano/${encodeURIComponent(id)}`).then(
      handle
    ),
};
