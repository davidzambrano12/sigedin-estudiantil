import React, { useEffect, useRef } from 'react';
import { actividadesBienestar, datos } from './datos';
import { documentos, ofertaGrado, solicitudesDemo } from './academico';
import { crucesConHorario, crucesCursoGrado, formatoFecha, proximaActividad, proximaClase } from './agenda';

const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

/**
 * Construye las notificaciones útiles de la cabecera a partir del estado del estudiante.
 */
export function generarNotificaciones(estado) {
  const lista = [];

  for (const id of estado.inscripcionesBienestar) {
    const actividad = actividadesBienestar.find(item => item.id === id);
    if (!actividad || actividad.cumplida) continue;
    const cruces = crucesConHorario(actividad);
    if (cruces.length) {
      lista.push({
        id: 'cruce-bienestar-' + actividad.id,
        tipo: 'alerta',
        etiqueta: 'Cruce en Bienestar',
        titulo: actividad.nombre,
        detalle: 'Coincide con ' + cruces.map(item => item.nombre).join(', ') + '.',
        ruta: '#mi-agenda'
      });
    }
  }

  for (const id of estado.cursosGrado) {
    const curso = ofertaGrado.find(item => item.id === id);
    if (!curso) continue;
    const cruces = crucesCursoGrado(curso);
    if (cruces.length) {
      lista.push({
        id: 'cruce-grado-' + curso.id,
        tipo: 'alerta',
        etiqueta: 'Cruce en curso de grado',
        titulo: `${curso.nombre} (${curso.horario})`,
        detalle: 'Coincide con ' + cruces.map(item => item.nombre).join(', ') + '.',
        ruta: '#grado'
      });
    }
  }

  const clase = proximaClase(datos.periodos['2026-2']);
  if (clase) {
    lista.push({
      id: `clase-${clase.materia.id}-${clase.dias}`,
      tipo: 'agenda',
      etiqueta: clase.dias === 0 ? 'Clase hoy' : clase.dias === 1 ? 'Clase mañana' : 'Próxima clase',
      titulo: clase.materia.nombre,
      detalle: `${diasSemana[clase.materia.dia]} · ${clase.materia.hora} · ${clase.materia.salon}`,
      ruta: '#inicio'
    });
  }

  const actividad = proximaActividad(estado.inscripcionesBienestar);
  if (actividad) {
    lista.push({
      id: 'bienestar-prox-' + actividad.id,
      tipo: 'agenda',
      etiqueta: 'Actividad próxima',
      titulo: actividad.nombre,
      detalle: `${formatoFecha(actividad.fecha)} · ${actividad.hora} · ${actividad.lugar}`,
      ruta: '#mi-agenda'
    });
  }

  const tramiteReciente = estado.tramites[0] || solicitudesDemo.find(item => item.estado === 'En revisión');
  if (tramiteReciente) {
    lista.push({
      id: `tramite-${tramiteReciente.id}-${tramiteReciente.estado || 'Radicada'}`,
      tipo: 'estado',
      etiqueta: tramiteReciente.vista === 'propuesta' ? 'Propuesta de grado' : 'Trámite en curso',
      titulo: `${tramiteReciente.id} · ${tramiteReciente.asunto}`,
      detalle: `Estado: ${tramiteReciente.estado || 'Radicada'}`,
      ruta: '#' + tramiteReciente.vista
    });
  }

  if (estado.adjuntosMatricula?.enviados) {
    lista.push({
      id: 'matricula-escenario-enviado',
      tipo: 'estado',
      etiqueta: 'Matrícula',
      titulo: 'Documentos de prueba en revisión',
      detalle: 'Enviaste el escenario de carga de documentos.',
      ruta: '#requisitos'
    });
  } else {
    const obligatorios = documentos.filter(([, , aprobado]) => aprobado).length;
    lista.push({
      id: `matricula-docs-${obligatorios}`,
      tipo: 'estado',
      etiqueta: 'Matrícula 2026-2',
      titulo: `${obligatorios} requisitos aprobados`,
      detalle: 'Consulta tus constancias de matrícula.',
      ruta: '#requisitos'
    });
  }

  return lista;
}

/**
 * Campana y panel desplegable de notificaciones en la cabecera.
 */
export function CentroNotificaciones({ notificaciones, vistas, marcarVistas }) {
  const control = useRef(null);
  const pendientes = notificaciones.filter(item => !vistas.includes(item.id));
  const hayAlertas = pendientes.some(item => item.tipo === 'alerta') || notificaciones.some(item => item.tipo === 'alerta');

  useEffect(() => {
    const cerrarFuera = event => {
      if (control.current && !control.current.contains(event.target)) control.current.open = false;
    };
    document.addEventListener('pointerdown', cerrarFuera);
    return () => document.removeEventListener('pointerdown', cerrarFuera);
  }, []);

  const cerrar = () => { if (control.current) control.current.open = false; };

  return <details ref={control} className="menu-notificaciones" onKeyDown={event => {
    if (event.key === 'Escape' && control.current.open) {
      event.stopPropagation();
      cerrar();
      control.current.querySelector('summary').focus();
    }
  }}>
    <summary aria-label={`Notificaciones (${pendientes.length} sin leer)`} title="Centro de notificaciones">
      <svg className="notif-icono" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3a6 6 0 0 0-6 6v3.5L4 15v1h16v-1l-2-2.5V9a6 6 0 0 0-6-6Zm0 18a2.5 2.5 0 0 0 2.4-1.8h-4.8A2.5 2.5 0 0 0 12 21Z" />
      </svg>
      {pendientes.length > 0 && <span className="notif-badge" data-alerta={hayAlertas}>{pendientes.length}</span>}
    </summary>
    <div className="notif-panel" role="region" aria-label="Centro de alertas y avisos">
      <div className="notif-cabecera">
        <div>
          <strong>Notificaciones</strong>
          <small>{pendientes.length ? `${pendientes.length} sin leer` : 'Todo al día'}</small>
        </div>
        {pendientes.length > 0 && <button type="button" className="notif-marcar" onClick={() => marcarVistas(notificaciones.map(item => item.id))}>
          Marcar vistas
        </button>}
      </div>
      {notificaciones.length ? <ul className="notif-lista">
        {notificaciones.map(item => {
          const nueva = !vistas.includes(item.id);
          return <li key={item.id} data-tipo={item.tipo} data-nueva={nueva}>
            <a href={item.ruta} onClick={() => {
              if (nueva) marcarVistas([...new Set([...vistas, item.id])]);
              cerrar();
            }}>
              <span className="notif-etiqueta">{item.etiqueta}</span>
              <strong>{item.titulo}</strong>
              <small>{item.detalle}</small>
            </a>
          </li>;
        })}
      </ul> : <p className="notif-vacio">No tienes avisos pendientes.</p>}
    </div>
  </details>;
}
