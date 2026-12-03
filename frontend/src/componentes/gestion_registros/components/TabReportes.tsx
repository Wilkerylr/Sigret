/* ======================================
   components/TabReportes.tsx
   Visualización y edición de reportes usando BusquedaReportes en modo embebido.
   ====================================== */

import React, { useMemo } from 'react';
import { useGestionReportes } from '../hooks/useGestionReportes';
import BusquedaReportes from '@/componentes/busqueda_reportes/Busqueda_reportes';
import {
  FormularioEdicion,
  crearConfigReporteEdicion,
} from '@/componentes/formulario_edicion';
import type { EntidadEditable } from '@/componentes/formulario_edicion';
import { useOpcionesFormulario } from '@/componentes/formulario_edicion/hooks/useOpcionesFormulario';

const TabReportes: React.FC = () => {
  const { reportes, cargando, reporteEditando, iniciarEdicion, guardarEdicion, cancelarEdicion } =
    useGestionReportes();
  const { opciones } = useOpcionesFormulario();

  const configReporte = useMemo(() => crearConfigReporteEdicion(opciones), [opciones]);

  if (cargando && reportes.length === 0) {
    return (
      <div className="tab-reportes">
        <div className="tab-header">
          <h2 className="tab-titulo">Reportes Técnicos</h2>
          <p className="tab-descripcion">Cargando reportes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tab-reportes">
      <BusquedaReportes
        datosIniciales={reportes}
        modoEmbebido={true}
        onEditarReporte={iniciarEdicion}
      />

      {reporteEditando && (
        <FormularioEdicion
          titulo={`Editar Reporte ${reporteEditando.numeroReporte}`}
          entidad={reporteEditando as unknown as EntidadEditable}
          configuracion={configReporte}
          onGuardar={guardarEdicion}
          onCancelar={cancelarEdicion}
          modo="editar"
          modal={true}
        />
      )}
    </div>
  );
};

export default TabReportes;
