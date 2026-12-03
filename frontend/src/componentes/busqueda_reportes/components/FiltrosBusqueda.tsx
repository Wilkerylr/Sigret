/* ======================================
   components/FiltrosBusqueda.tsx
   Panel de filtros avanzados para la búsqueda de reportes
   ====================================== */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FiltrosBusqueda as FiltrosBusquedaType } from '../types';
import { useOpcionesBusqueda } from '../hooks/useOpcionesBusqueda';
import { OPCIONES_CANTIDAD_REPORTES } from '../constants/opcionesBusqueda';

interface FiltrosBusquedaProps {
  filtros: FiltrosBusquedaType;
  onCambiarFiltro: (name: keyof FiltrosBusquedaType, value: string | string[]) => void;
  onAplicar: () => void;
  onLimpiar: () => void;
  visible: boolean;
}

interface MultiSelectProps {
  id: string;
  label: string;
  opciones: Array<{ value: string; label: string }>;
  valores: string[];
  placeholder: string;
  onChange: (valores: string[]) => void;
}

const MultiSelectFiltro: React.FC<MultiSelectProps> = ({
  id,
  label,
  opciones,
  valores,
  placeholder,
  onChange,
}) => {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const opcionesFiltradas = useMemo(
    () => opciones.filter((op) => op.value !== ''),
    [opciones],
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleValor = (valor: string) => {
    if (valores.includes(valor)) {
      onChange(valores.filter((v) => v !== valor));
    } else {
      onChange([...valores, valor]);
    }
  };

  const resumen =
    valores.length === 0
      ? placeholder
      : valores.length === 1
        ? valores[0]
        : `${valores.length} seleccionados`;

  return (
    <div className="busqueda-filtro-grupo busqueda-filtro-grupo-multi" ref={ref}>
      <label htmlFor={id} className="busqueda-filtro-label">
        {label}
      </label>
      <button
        id={id}
        type="button"
        className={`busqueda-filtro-multi-trigger ${abierto ? 'abierto' : ''}`}
        onClick={() => setAbierto((prev) => !prev)}
        aria-expanded={abierto}
      >
        <span className={valores.length === 0 ? 'busqueda-filtro-multi-placeholder' : ''}>
          {resumen}
        </span>
        <ChevronDown size={16} />
      </button>
      {abierto && (
        <div className="busqueda-filtro-multi-dropdown" role="listbox" aria-multiselectable="true">
          {opcionesFiltradas.length === 0 ? (
            <div className="busqueda-filtro-multi-vacio">Sin opciones</div>
          ) : (
            opcionesFiltradas.map((op) => {
              const checked = valores.includes(op.value);
              return (
                <label key={op.value} className="busqueda-filtro-multi-opcion">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleValor(op.value)}
                  />
                  <span>{op.label}</span>
                </label>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

const FiltrosBusqueda: React.FC<FiltrosBusquedaProps> = ({
  filtros,
  onCambiarFiltro,
  onAplicar,
  onLimpiar,
  visible,
}) => {
  const { etiquetas, tecnicos, repuestos } = useOpcionesBusqueda();

  if (!visible) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    onCambiarFiltro(e.target.name as keyof FiltrosBusquedaType, e.target.value);
  };

  return (
    <div className="busqueda-panel-filtros">
      <div className="busqueda-filtros-grid">
        <div className="busqueda-filtro-grupo">
          <label htmlFor="filtro-numeroReporte" className="busqueda-filtro-label">
            N° de Reporte
          </label>
          <input
            id="filtro-numeroReporte"
            type="text"
            name="numeroReporte"
            className="busqueda-filtro-input"
            placeholder="Ej: REP-001"
            value={filtros.numeroReporte}
            onChange={handleInputChange}
          />
        </div>

        <MultiSelectFiltro
          id="filtro-etiqueta"
          label="Etiquetas"
          opciones={etiquetas}
          valores={filtros.etiqueta}
          placeholder="Todas las etiquetas"
          onChange={(valores) => onCambiarFiltro('etiqueta', valores)}
        />

        <div className="busqueda-filtro-grupo">
          <label htmlFor="filtro-cantidadReportes" className="busqueda-filtro-label">
            Cantidad de Reportes
          </label>
          <select
            id="filtro-cantidadReportes"
            name="cantidadReportes"
            className="busqueda-filtro-select"
            value={filtros.cantidadReportes}
            onChange={handleInputChange}
          >
            {OPCIONES_CANTIDAD_REPORTES.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>
        </div>

        <MultiSelectFiltro
          id="filtro-repuesto"
          label="Repuestos"
          opciones={repuestos}
          valores={filtros.repuesto}
          placeholder="Todos los repuestos"
          onChange={(valores) => onCambiarFiltro('repuesto', valores)}
        />

        <div className="busqueda-filtro-grupo">
          <label htmlFor="filtro-fechaDesde" className="busqueda-filtro-label">
            Fecha Desde
          </label>
          <input
            id="filtro-fechaDesde"
            type="date"
            name="fechaDesde"
            className="busqueda-filtro-input"
            value={filtros.fechaDesde}
            onChange={handleInputChange}
          />
        </div>

        <div className="busqueda-filtro-grupo">
          <label htmlFor="filtro-fechaHasta" className="busqueda-filtro-label">
            Fecha Hasta
          </label>
          <input
            id="filtro-fechaHasta"
            type="date"
            name="fechaHasta"
            className="busqueda-filtro-input"
            value={filtros.fechaHasta}
            onChange={handleInputChange}
          />
        </div>

        <MultiSelectFiltro
          id="filtro-tecnico"
          label="Técnicos"
          opciones={tecnicos}
          valores={filtros.tecnico}
          placeholder="Todos los técnicos"
          onChange={(valores) => onCambiarFiltro('tecnico', valores)}
        />
      </div>

      <div className="busqueda-filtros-acciones">
        <button type="button" className="busqueda-btn-limpiar" onClick={onLimpiar}>
          Limpiar filtros
        </button>
        <button type="button" className="busqueda-btn-aplicar" onClick={onAplicar}>
          Aplicar filtros
        </button>
      </div>
    </div>
  );
};

export default FiltrosBusqueda;
