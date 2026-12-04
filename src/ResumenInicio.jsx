import React from 'react';
import { formatoFecha, proximaActividad, proximaClase } from './agenda';

const dias = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];

export default function ResumenInicio({ estado, materias, abrir }) {
  const clase = proximaClase(materias);
  const actividad = proximaActividad(estado.inscripcionesBienestar);
  const solicitud = estado.tramites.find(item => item.vista === 'solicitudes')
    || estado.solicitudes.find(item => item.vista === 'solicitudes');
  const etiquetaClase = estado.periodo === '2026-2' ? 'Próxima clase' : 'Clase del horario consultado';
  return <section aria-labelledby="resumen-inicio" className="panel">
    <h2 id="resumen-inicio">Mi agenda</h2>
    <div className="resumen-inicio">
      <article><h3>{etiquetaClase}</h3>{clase ? <>
        <strong>{clase.materia.nombre}</strong><p>{dias[clase.materia.dia]} · {clase.materia.hora}</p>
        <button onClick={() => abrir({ tipo:'materia', materia:clase.materia })}>Ver clase</button>
      </> : <p>No hay clases en este periodo.</p>}</article>
      <article><h3>Bienestar</h3>{actividad ? <>
        <strong>{actividad.nombre}</strong><p>{formatoFecha(actividad.fecha)} · {actividad.hora}</p>
      </> : <p>No tienes actividades próximas inscritas.</p>}
        <a href={actividad ? '#mi-agenda' : '#bienestar'}>{actividad ? 'Ver mi agenda de Bienestar' : 'Explorar actividades'}</a>
      </article>
      <article><h3>Última solicitud</h3>{solicitud ? <>
        <strong>{solicitud.asunto}</strong><p>{solicitud.estado ?? 'Radicada'}</p>
      </> : <p>Aún no has radicado solicitudes.</p>}
        <a href="#solicitudes">Ir a solicitudes</a>
      </article>
    </div>
  </section>;
}
