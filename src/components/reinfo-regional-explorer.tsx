"use client";

import { useMemo, useState } from "react";
import type { ReinfoTerritorialSnapshot } from "@/lib/schemas";

type Props = { cuts: ReinfoTerritorialSnapshot[] };

const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const cutLabel = (cut: ReinfoTerritorialSnapshot) => cut.cutoffDate.split("-").reverse().join("/");

const numberFormatter = new Intl.NumberFormat("es-PE");
const percentFormatter = new Intl.NumberFormat("es-PE", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function ReinfoRegionalExplorer({ cuts }: Props) {
  const [cutId, setCutId] = useState(cuts[0].id);
  const cut = cuts.find((entry) => entry.id === cutId) ?? cuts[0];
  const { regions, totalRegistered: total } = cut;
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"count" | "name">("count");
  const [showAll, setShowAll] = useState(false);

  const visibleRegions = useMemo(() => {
    const normalized = normalize(query);
    const filtered = regions.filter((region) => normalize(region.name).includes(normalized));
    const sorted = [...filtered].sort((a, b) => (
      sort === "count"
        ? b.count - a.count || a.name.localeCompare(b.name, "es")
        : a.name.localeCompare(b.name, "es")
    ));
    return showAll || normalized ? sorted : sorted.slice(0, 10);
  }, [query, regions, showAll, sort]);

  const maximum = Math.max(...regions.map((region) => region.count), 1);

  return (
    <section className="reinfo-regional-explorer" aria-labelledby="reinfo-regional-heading">
      <div className="section-heading">
        <p className="eyebrow">Distribución departamental</p>
        <h2 id="reinfo-regional-heading">Inscripciones vigentes por departamento</h2>
        <p>
          Cambia la fecha para comparar las consultas del MINEM. Las barras se ajustan al mayor valor del corte elegido.
          El formulario separa Callao y ofrece Lima Metropolitana como opción adicional.
        </p>
      </div>

      <div className="reinfo-explorer-controls">
        <label>
          Fecha de consulta
          <select value={cut.id} onChange={(event) => setCutId(event.target.value)}>
            {cuts.map((entry) => <option key={entry.id} value={entry.id}>{cutLabel(entry)}</option>)}
          </select>
        </label>
        <label>
          Buscar departamento
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ej. Puno, Arequipa o Madre de Dios"
          />
        </label>
        <label>
          Ordenar
          <select value={sort} onChange={(event) => setSort(event.target.value as "count" | "name")}>
            <option value="count">Mayor número</option>
            <option value="name">Nombre</option>
          </select>
        </label>
      </div>

      <p role="status">
        Nacional al {cutLabel(cut)} · <strong>{numberFormatter.format(total)} inscripciones vigentes</strong>
        {visibleRegions.length === 0 && " · Sin coincidencias. Prueba con otro nombre."}
      </p>
      <ol className="reinfo-region-bars">
        {visibleRegions.map((region) => (
          <li key={region.id}>
            <div>
              <strong>{region.name}</strong>
              <span>{numberFormatter.format(region.count)}</span>
              <small>{percentFormatter.format(region.count / total)} del total</small>
            </div>
            <span className="reinfo-bar-track" aria-hidden>
              <i style={{ width: `${(region.count / maximum) * 100}%` }} />
            </span>
          </li>
        ))}
      </ol>

      {!query.trim() && regions.length > 10 && (
        <button type="button" onClick={() => setShowAll((value) => !value)}>
          {showAll ? "Mostrar los diez principales" : "Mostrar todos los ámbitos"}
        </button>
      )}
    </section>
  );
}
