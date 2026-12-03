/* ======================================
   Busqueda_reportes.tsx
   Página principal de búsqueda de reportes con paginación
   ====================================== */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Filter, Search } from 'lucide-react';
import './busqueda_reportes.css';
import FiltrosBusqueda from './components/FiltrosBusqueda';
import ResultadosBusqueda from './components/ResultadosBusqueda';
import Paginacion from './components/Paginacion';
import {
  FiltrosBusqueda as FiltrosBusquedaType,
  ReporteResumen,
  FILTROS_INICIALES,
} from './types';

interface BusquedaReportesProps {
  /** Datos iniciales desde una fuente externa (API) */
  datosIniciales?: ReporteResumen[];
  /** Si es true, oculta el título "Búsqueda de Reportes" (modo embebido) */
  modoEmbebido?: boolean;
  /** Callback para editar un reporte (usado en gestión de registros) */
  onEditarReporte?: (reporte: ReporteResumen) => void;
}

// ─── Componente principal ────────────────────────────────────────────────────
const BusquedaReportes: React.FC<BusquedaReportesProps> = ({
  datosIniciales,
  modoEmbebido = false,
  onEditarReporte,
}) => {
  // Usar datos de props si existen, sino vacío (a la espera de la API)
  const reportes: ReporteResumen[] = datosIniciales ?? [];
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [filtrosVisibles, setFiltrosVisibles] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosBusquedaType>({ ...FILTROS_INICIALES });
  const [filtrosAplicados, setFiltrosAplicados] = useState<FiltrosBusquedaType>({
    ...FILTROS_INICIALES,
  });
  const [resultados, setResultados] = useState<ReporteResumen[]>([]);
  const [haBuscado, setHaBuscado] = useState(false);

  // ── Estado de paginación ──
  const [paginaActual, setPaginaActual] = useState(1);
  const [itemsPorPagina, setItemsPorPagina] = useState(10);

  // Sincronizar resultados cuando cambien los datos externos
  useEffect(() => {
    if (datosIniciales && datosIniciales.length > 0) {
      setResultados(datosIniciales);
      setHaBuscado(true);
      setPaginaActual(1);
    }
  }, [datosIniciales]);

  // ── Lógica de filtrado ──
  const ejecutarBusqueda = useCallback(() => {
    const termino = terminoBusqueda.toLowerCase().trim();
    let resultado = [...reportes];

    // Filtrar por término de búsqueda
    if (termino) {
      resultado = resultado.filter(
        (r) =>
          r.numeroReporte.toLowerCase().includes(termino) ||
          r.cliente.toLowerCase().includes(termino) ||
          r.equipo.toLowerCase().includes(termino),
      );
    }

    // Aplicar filtros avanzados (OR dentro del filtro, AND entre filtros)
    if (filtrosAplicados.etiqueta.length > 0) {
      resultado = resultado.filter((r) =>
        filtrosAplicados.etiqueta.some((e) => r.etiquetas.includes(e)),
      );
    }
    if (filtrosAplicados.repuesto.length > 0) {
      resultado = resultado.filter((r) =>
        r.repuestos.some((rep) => filtrosAplicados.repuesto.includes(rep.nombre)),
      );
    }
    if (filtrosAplicados.fechaDesde) {
      resultado = resultado.filter((r) => r.fechaReporte >= filtrosAplicados.fechaDesde);
    }
    if (filtrosAplicados.fechaHasta) {
      resultado = resultado.filter((r) => r.fechaReporte <= filtrosAplicados.fechaHasta);
    }
    if (filtrosAplicados.tecnico.length > 0) {
      resultado = resultado.filter((r) =>
        filtrosAplicados.tecnico.some((t) => r.tecnicos.includes(t)),
      );
    }

    setResultados(resultado);
    setHaBuscado(true);
    setPaginaActual(1);
  }, [terminoBusqueda, filtrosAplicados, reportes]);

  // ── Handlers ──
  const handleBuscar = () => {
    ejecutarBusqueda();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      ejecutarBusqueda();
    }
  };

  const handleCambiarFiltro = (name: keyof FiltrosBusquedaType, value: string | string[]) => {
    setFiltros((prev) => ({ ...prev, [name]: value }));
  };

  const handleAplicarFiltros = () => {
    const filtrosNuevos = { ...filtros };
    setFiltrosAplicados(filtrosNuevos);

    // Ejecutar búsqueda inmediatamente con los nuevos filtros
    const termino = terminoBusqueda.toLowerCase().trim();
    let resultado = [...reportes];

    if (termino) {
      resultado = resultado.filter(
        (r) =>
          r.numeroReporte.toLowerCase().includes(termino) ||
          r.cliente.toLowerCase().includes(termino) ||
          r.equipo.toLowerCase().includes(termino),
      );
    }
    if (filtrosNuevos.etiqueta.length > 0) {
      resultado = resultado.filter((r) =>
        filtrosNuevos.etiqueta.some((e) => r.etiquetas.includes(e)),
      );
    }
    if (filtrosNuevos.repuesto.length > 0) {
      resultado = resultado.filter((r) =>
        r.repuestos.some((rep) => filtrosNuevos.repuesto.includes(rep.nombre)),
      );
    }
    if (filtrosNuevos.fechaDesde) {
      resultado = resultado.filter((r) => r.fechaReporte >= filtrosNuevos.fechaDesde);
    }
    if (filtrosNuevos.fechaHasta) {
      resultado = resultado.filter((r) => r.fechaReporte <= filtrosNuevos.fechaHasta);
    }
    if (filtrosNuevos.tecnico.length > 0) {
      resultado = resultado.filter((r) =>
        filtrosNuevos.tecnico.some((t) => r.tecnicos.includes(t)),
      );
    }

    setResultados(resultado);
    setHaBuscado(true);
    setPaginaActual(1);
  };

  const handleLimpiarFiltros = () => {
    const filtrosLimpios = { ...FILTROS_INICIALES };
    setFiltros(filtrosLimpios);
    setFiltrosAplicados(filtrosLimpios);
    setTerminoBusqueda('');
    setResultados(reportes);
    setHaBuscado(false);
    setPaginaActual(1);
  };

  // ── Paginación ──
  const totalPaginas = Math.max(1, Math.ceil(resultados.length / itemsPorPagina));
  const resultadosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return resultados.slice(inicio, inicio + itemsPorPagina);
  }, [resultados, paginaActual, itemsPorPagina]);

  const handleCambiarPagina = (pagina: number) => {
    setPaginaActual(pagina);
  };

  const handleCambiarItemsPorPagina = (items: number) => {
    setItemsPorPagina(items);
    setPaginaActual(1);
  };

  const hayFiltrosActivos = Object.values(filtrosAplicados).some((value) =>
    Array.isArray(value) ? value.length > 0 : value !== '',
  );
  const mostrarPaginacion = haBuscado && resultados.length > 0;

  return (
    <div className={modoEmbebido ? '' : 'busqueda-contenedor'}>
      {!modoEmbebido && <h1 className="busqueda-titulo">Búsqueda de Reportes</h1>}

      {/* Barra de búsqueda superior */}
      <div className="busqueda-barra-superior">
        <div className="busqueda-input-wrapper">
          <input
            type="text"
            className="busqueda-input-texto"
            placeholder="Buscar por número de reporte, cliente o equipo..."
            value={terminoBusqueda}
            onChange={(e) => setTerminoBusqueda(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button type="button" className="busqueda-btn-buscar" onClick={handleBuscar}>
          <Search size={16} />
          Buscar
        </button>
        <button
          type="button"
          className={`busqueda-btn-filtros ${filtrosVisibles ? 'activo' : ''}`}
          onClick={() => setFiltrosVisibles(!filtrosVisibles)}
        >
          <Filter size={16} />
          Filtros
          {hayFiltrosActivos && ' •'}
        </button>
      </div>

      {/* Paginación debajo de la barra de búsqueda */}
      {mostrarPaginacion && (
        <Paginacion
          className="busqueda-paginacion--top"
          paginaActual={paginaActual}
          totalPaginas={totalPaginas}
          totalItems={resultados.length}
          itemsPorPagina={itemsPorPagina}
          onCambiarPagina={handleCambiarPagina}
          onCambiarItemsPorPagina={handleCambiarItemsPorPagina}
        />
      )}

      {/* Panel de filtros */}
      <FiltrosBusqueda
        filtros={filtros}
        onCambiarFiltro={handleCambiarFiltro}
        onAplicar={handleAplicarFiltros}
        onLimpiar={handleLimpiarFiltros}
        visible={filtrosVisibles}
      />

      {/* Resultados */}
      <ResultadosBusqueda
        resultados={resultadosPaginados}
        resultadosTotal={resultados.length}
        busquedaRealizada={haBuscado}
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        itemsPorPagina={itemsPorPagina}
        onCambiarPagina={handleCambiarPagina}
        onCambiarItemsPorPagina={handleCambiarItemsPorPagina}
        onEditarReporte={onEditarReporte}
      />
    </div>
  );
};

export default BusquedaReportes;
