import './form_registro_reportes.css';
import { useState, useEffect } from 'react';
import { Loader2} from 'lucide-react';
import { useFormReporte } from './hooks/useFormReporte';
import { useOpcionesReporte } from './hooks/useOpcionesReporte';
import { useQueryClient } from '@tanstack/react-query';
import apiClient from '@/api/client';
import { BotonesAccion } from './components';
import {
  DatosCliente,
  DatosServicio,
  RepuestosEmpleados,
  EtiquetasTecnicos,
  DeclaracionRadio,
  DatosControl,
} from './sections';
import { Smile, Frown } from 'lucide-react';


type TipoAlerta = 'exito' | 'error';

function FormRegistroReportes() {
  const { isLoading, error: loadError, opciones, plantillasData } = useOpcionesReporte();
  const queryClient = useQueryClient();
  const [alerta, setAlerta] = useState<{ tipo: TipoAlerta; mensaje: string } | null>(null);

  const crearEtiqueta = async (nombre: string) => {
    const { data } = await apiClient.post('/etiquetas', { nombre });
    const etiqueta = data.etiqueta;
    await queryClient.invalidateQueries({ queryKey: ['opciones', 'etiquetas'] });
    return { value: String(etiqueta.id), label: etiqueta.nombre };
  };

  const crearRepuesto = async (nombre: string) => {
    const { data } = await apiClient.post('/repuestos', { nombre });
    const repuesto = data.repuesto;
    await queryClient.invalidateQueries({ queryKey: ['opciones', 'repuestos'] });
    return { value: String(repuesto.id), label: repuesto.nombre };
  };

  const {
    formData,
    handleChange,
    handleNumberChange,
    handleNumericInput,
    agregarRepuesto,
    eliminarRepuesto,
    agregarEtiqueta,
    eliminarEtiqueta,
    agregarTecnico,
    eliminarTecnico,
    handleSubmit,
    limpiarFormulario,
    validarCamposRequeridos,
    submitting,
    submitError,
  } = useFormReporte({ plantillasData });

  useEffect(() => {
    if (submitError) {
      setAlerta({ tipo: 'error', mensaje: submitError });
    }
  }, [submitError]);

  const handleGuardar = async () => {
    const exito = await handleSubmit();
    if (exito) {
      setAlerta({ tipo: 'exito', mensaje: 'Reporte guardado exitosamente' });
      setTimeout(() => setAlerta(null), 5000);
    }
  };

  if (isLoading) {
    return (
      <div
        className="registro-reporte-contenedor"
        style={{ textAlign: 'center', padding: '4rem 1.5rem' }}
      >
        <p>Cargando datos del formulario...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        className="registro-reporte-contenedor"
        style={{ textAlign: 'center', padding: '4rem 1.5rem' }}
      >
        <p style={{ color: 'var(--color-error)' }}>Error al cargar datos: {String(loadError)}</p>
      </div>
    );
  }

  const sinClientes = opciones.clientes.length === 0;
  const sinEstados = opciones.estados.length === 0;
  const mostrarAdvertencia = sinClientes || sinEstados;

  return (
    <div className="registro-reporte-contenedor">
      {mostrarAdvertencia && (
        <div
          style={{
            background: '#fff3cd',
            border: '1px solid #ffc107',
            borderRadius: '8px',
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            fontSize: '0.85rem',
          }}
        >
          {sinClientes && (
            <p>
              No hay clientes activos disponibles. Debe registrar clientes antes de crear reportes.
            </p>
          )}
          {sinEstados && <p>No hay estados de equipo configurados.</p>}
        </div>
      )}

      {/* Overlay de spinner mientras se guarda */}
      {submitting && (
        <div className="rr-overlay rr-spinner-bg">
          <div className="rr-spinner-contenido">
            <Loader2 className="rr-spin" size={24} />
            <span className="rr-spinner-texto">Guardando reporte...</span>
          </div>
        </div>
      )}

      {/* Ventana emergente de éxito/error */}
      {alerta && (
        <div className="rr-overlay rr-alerta-bg">
          <div className={"rr-alerta-modal rr-alerta-" + alerta.tipo}>
            <div className="rr-alerta-contenido">
              {alerta.tipo === 'exito' ? (
                <span className="rr-alerta-icono"><Smile /></span>
              ) : (
                <span className="rr-alerta-icono"><Frown /></span>
              )}
              <strong>{alerta.tipo === 'exito' ? 'Éxito' : 'Error'}</strong>
              <p>{alerta.mensaje}</p>
            </div>
            <button
              type="button"
              className="rr-alerta-cerrar"
              onClick={() => setAlerta(null)}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <form>
        <div className="registro-reporte-campos">
          <h3 className="seccion-titulo">Datos del Cliente</h3>
          <DatosCliente
            cliente={formData.cliente}
            equipo={formData.equipo}
            opcionesClientes={opciones.clientes}
            onChange={handleChange}
          />

          <hr className="seccion-divisor" />

          <h3 className="seccion-titulo">Datos del Servicio</h3>
          <DatosServicio
            descripcionFalla={formData.descripcionFalla}
            trabajoRealizado={formData.trabajoRealizado}
            posibleCausa={formData.posibleCausa}
            anotaciones={formData.anotaciones}
            reportadoPor={formData.reportadoPor}
            onChange={handleChange}
          />

          <hr className="seccion-divisor" />

          <h3 className="seccion-titulo">Repuestos Empleados</h3>
          <RepuestosEmpleados
            repuestoSeleccionado={formData.repuestoSeleccionado}
            cantidad={formData.cantidad}
            repuestos={formData.repuestos}
            opcionesRepuestos={opciones.repuestos}
            onAgregar={agregarRepuesto}
            onEliminar={eliminarRepuesto}
            onChange={handleChange}
            onNumericChange={handleNumericInput}
            onNuevoRepuesto={crearRepuesto}
          />

          <hr className="seccion-divisor" />

          <h3 className="seccion-titulo">Declaración</h3>
          <DeclaracionRadio
            declaracion={formData.declaracion}
            opcionesDeclaraciones={opciones.estados}
            onChange={handleChange}
          />

          <hr className="seccion-divisor" />

          <h3 className="seccion-titulo">Etiquetas y Técnicos</h3>
          <EtiquetasTecnicos
            etiquetaSeleccionada={formData.etiquetaSeleccionada}
            etiquetas={formData.etiquetas}
            opcionesEtiquetas={opciones.etiquetas}
            tecnicoSeleccionado={formData.tecnicoSeleccionado}
            tecnicos={formData.tecnicos}
            opcionesTecnicos={opciones.tecnicos}
            onAgregarEtiqueta={agregarEtiqueta}
            onEliminarEtiqueta={eliminarEtiqueta}
            onAgregarTecnico={agregarTecnico}
            onEliminarTecnico={eliminarTecnico}
            onNuevoEtiqueta={crearEtiqueta}
            onChange={handleChange}
          />
        </div>

        <div className="registro-reporte-control">
          <h3 className="seccion-titulo">Datos de Control</h3>
          <DatosControl
            numeroReporte={formData.numeroReporte}
            plantilla={formData.plantilla}
            opcionesPlantillas={opciones.plantillas}
            fechaReporte={formData.fechaReporte}
            fechaAtencion={formData.fechaAtencion}
            horaInicio={formData.horaInicio}
            horaFinalizacion={formData.horaFinalizacion}
            onChange={handleChange}
            onNumberChange={handleNumberChange}
          />
        </div>
      </form>

      <BotonesAccion
        onCancelar={limpiarFormulario}
        onGuardar={handleGuardar}
        deshabilitado={!validarCamposRequeridos() || submitting}
      />
    </div>
  );
}

export default FormRegistroReportes;


