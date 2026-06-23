import { useState } from "react";
import { TABLES } from "./config.js";
import CrudTable from "./CrudTable.jsx";
import Procedures from "./Procedures.jsx";

export default function App() {
  // Pestaña activa: el nombre de una tabla, o "__proc__" para procedimientos.
  const [active, setActive] = useState(TABLES[0].name);
  const current = TABLES.find((t) => t.name === active);

  return (
    <div className="app">
      <header>
        <h1>♻️ Gestión sqlecenario5</h1>
        <p className="sub">CRUD y procedimientos almacenados (MySQL)</p>
      </header>

      <nav className="tabs">
        {TABLES.map((t) => (
          <button
            key={t.name}
            className={t.name === active ? "tab active" : "tab"}
            onClick={() => setActive(t.name)}
          >
            {t.label}
          </button>
        ))}
        <button
          className={active === "__proc__" ? "tab active" : "tab"}
          onClick={() => setActive("__proc__")}
        >
          ⚙️ Procedimientos
        </button>
      </nav>

      {/* La "key" reinicia el componente al cambiar de pestaña, así no se
          mezclan datos ni formularios entre una y otra. */}
      {active === "__proc__" ? (
        <Procedures key="proc" />
      ) : (
        <CrudTable key={current.name} config={current} />
      )}
    </div>
  );
}
