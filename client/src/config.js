// Aquí se describe cada tabla: su nombre real, su clave primaria y los campos
// con una etiqueta bonita. La interfaz se construye sola a partir de esto, así
// que si mañana quieres agregar otra tabla, solo la añades aquí.
export const TABLES = [
  {
    name: "Ciudadano",
    label: "Ciudadanos",
    pk: "id_ciudadano",
    fields: [
      { key: "id_ciudadano", label: "ID Ciudadano" },
      { key: "nombre", label: "Nombre" },
      { key: "direccion", label: "Dirección" },
      { key: "telefono", label: "Teléfono" },
    ],
  },
  {
    name: "Encargado",
    label: "Encargados",
    pk: "id_encargado",
    fields: [
      { key: "id_encargado", label: "ID Encargado" },
      { key: "nombre", label: "Nombre" },
      { key: "cargo", label: "Cargo" },
    ],
  },
  {
    name: "Material",
    label: "Materiales",
    pk: "id_material",
    fields: [
      { key: "id_material", label: "ID Material" },
      { key: "nombre_material", label: "Nombre del material" },
      { key: "tipo_material", label: "Tipo de material" },
    ],
  },
];
