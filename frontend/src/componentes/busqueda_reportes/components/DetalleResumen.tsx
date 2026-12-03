/* ======================================
   components/DetalleResumen.tsx
   Vista resumida expandible de un reporte.
   Muestra solo la información clave solicitada al desplegar "Ver detalle".
   ====================================== */

import React from 'react';
import { ReporteResumen } from '../types';

interface DetalleResumenProps {
  reporte: ReporteResumen;
}

const DetalleResumen: React.FC<DetalleResumenProps> = ({ reporte }) => {
  const horario = [reporte.horaInicio, reporte.horaFinalizacion].filter(Boolean).join(' - ');

  return (
    <div className="busqueda-detalle">
      <div className="busqueda-detalle-grid">
        <div className="busqueda-detalle-campo busqueda-detalle-campo-descripcion">
          <span className="busqueda-detalle-campo-label">Descripción de la falla</span>
          <span className="busqueda-detalle-campo-valor">
            {reporte.descripcionFalla || 'Sin descripción'}
          </span>
        </div>

        <div className="busqueda-detalle-campo">
          <span className="busqueda-detalle-campo-label">Etiquetas</span>
          <div className="busqueda-detalle-tags">
            {reporte.etiquetas.length > 0 ? (
              reporte.etiquetas.map((etiqueta) => (
                <span key={etiqueta} className="busqueda-detalle-tag">
                  {etiqueta}
                </span>
              ))
            ) : (
              <span className="busqueda-detalle-campo-valor">Sin etiquetas</span>
            )}
          </div>
        </div>

        <div className="busqueda-detalle-campo">
          <span className="busqueda-detalle-campo-label">Técnico</span>
          <div className="busqueda-detalle-tags">
            {reporte.tecnicos.length > 0 ? (
              reporte.tecnicos.map((tecnico) => (
                <span key={tecnico} className="busqueda-detalle-tag">
                  {tecnico}
                </span>
              ))
            ) : (
              <span className="busqueda-detalle-campo-valor">Sin técnicos asignados</span>
            )}
          </div>
        </div>

        <div className="busqueda-detalle-campo">
          <span className="busqueda-detalle-campo-label">Repuestos</span>
          <div className="busqueda-detalle-tags">
            {reporte.repuestos.length > 0 ? (
              reporte.repuestos.map((repuesto) => (
                <span key={repuesto.id || repuesto.nombre} className="busqueda-detalle-tag">
                  {repuesto.cantidad}x {repuesto.nombre}
                </span>
              ))
            ) : (
              <span className="busqueda-detalle-campo-valor">Sin repuestos</span>
            )}
          </div>
        </div>

        <div className="busqueda-detalle-campo">
          <span className="busqueda-detalle-campo-label">Hora de inicio y fin</span>
          <span className="busqueda-detalle-campo-valor">{horario || 'Sin horario'}</span>
        </div>

        <div className="busqueda-detalle-campo">
          <span className="busqueda-detalle-campo-label">Declaración</span>
          <span className="busqueda-detalle-campo-valor">
            {reporte.declaracion || 'Sin declaración'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default DetalleResumen;
