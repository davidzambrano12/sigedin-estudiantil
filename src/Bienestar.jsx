import React, { useState } from 'react';
import { actividadesBienestar } from './datos';
import { crucesConHorario, descargarCalendario, duracionActividad, formatoFecha } from './agenda';
import movimiento from './assets/bienestar/movimiento.jpg';
import fotografia from './assets/bienestar/fotografia.jpg';
import deporte from './assets/bienestar/deporte.jpg';
import estudio from './assets/bienestar/estudio.jpg';
import arte from './assets/bienestar/arte.jpg';
import equipo from './assets/bienestar/equipo.jpg';

const fotos = { movimiento, fotografia, deporte, estudio, arte, equipo };
const categorias = [...new Set(actividadesBienestar.map(item => item.categoria))];
const actividadesOrdenadas = [...actividadesBienestar].sort((a, b) => Number(Boolean(a.cumplida)) - Number(Boolean(b.cumplida)) || a.fecha.localeCompare(b.fecha));
function Anuncio({ actividad, inscrita, cambiarInscripcion }) {
  const cruces = actividad.cumplida ? [] : crucesConHorario(actividad);
  const disponibles = Math.max(0, actividad.cupos - (inscrita ? 1 : 0));
  const estado = actividad.cumplida ? 'Cumplida' : inscrita ? 'Inscripción confirmada' : disponibles ? 'Inscripciones abiertas' : 'Sin cupos';
  const accion = actividad.cumplida ? 'Actividad cumplida' : inscrita ? 'Cancelar inscripción' : disponibles ? 'Inscribirme' : 'Sin cupos';
  return <article aria-labelledby={'actividad-' + actividad.id}>
    <img className="anuncio-foto" src={fotos[actividad.foto]} width="800" height="450" alt="" loading="lazy" />
    <div className="anuncio-contenido">
      <div className="anuncio-cabecera">
        <p className="anuncio-categoria">{actividad.categoria}</p>
        <span className="anuncio-estado" data-inscrita={inscrita || actividad.cumplida}>{estado}</span>
      </div>
      <h3 id={'actividad-' + actividad.id}>{actividad.nombre}</h3>
      <p>{actividad.descripcion}</p>
      <div className="anuncio-datos">
        <time dateTime={actividad.fecha}>{formatoFecha(actividad.fecha)} · {actividad.hora} · {duracionActividad} min</time>
        <span>{actividad.lugar} · Mocoa</span>
      </div>
      {cruces.length > 0 && <p className="agenda-cruce">Coincide con {cruces.map(item => item.nombre).join(', ')}.</p>}
      <div className="anuncio-acciones">
        <span>{actividad.cumplida ? 'Asistencia registrada' : `${disponibles} ${disponibles === 1 ? 'cupo disponible' : 'cupos disponibles'}`}</span>
        <button type="button" className={inscrita ? '' : 'primario'}
          disabled={actividad.cumplida || (!inscrita && !disponibles)}
          aria-label={`${accion}: ${actividad.nombre}`}
          onClick={() => cambiarInscripcion(actividad.id)}>{accion}</button>
        {inscrita && !actividad.cumplida && <button type="button" onClick={() => descargarCalendario(actividad)}>Añadir al calendario</button>}
      </div>
    </div>
  </article>;
}

export default function Bienestar({ inscripciones, cambiarInscripcion, agendaInicial = false }) {
  const [categoria, setCategoria] = useState('');
  const [modo, setModo] = useState(agendaInicial ? 'mis-inscripciones' : 'todas');
  const visibles = actividadesOrdenadas.filter(item => {
    if (categoria && item.categoria !== categoria) return false;
    if (modo === 'mis-inscripciones') return inscripciones.includes(item.id);
    if (modo === 'cupos') return !item.cumplida && !inscripciones.includes(item.id) && item.cupos > 0;
    return true;
  });

  return <section className="bienestar" aria-labelledby="actividades-mocoa">
    <h1 className="solo-lectores">Actividades de Bienestar</h1>
    <p className="bienestar-intro">Consulta las actividades de Bienestar Universitario de tu sede. Puedes cancelar tu inscripción mientras la actividad siga sin completarse.</p>
    <h2 id="actividades-mocoa">Actividades de Mocoa</h2>
    <div className="bienestar-filtros" aria-label="Filtrar actividades">
      <div className="bienestar-modos" role="group" aria-label="Estado de inscripción">
        {[['todas', 'Todas'], ['cupos', 'Con cupos'], ['mis-inscripciones', `Mis inscripciones (${inscripciones.length})`]].map(([id, etiqueta]) =>
          <button key={id} type="button" aria-pressed={modo === id} onClick={() => setModo(id)}>{etiqueta}</button>)}
      </div>
      <label>Categoría <select value={categoria} onChange={event => setCategoria(event.target.value)}>
        <option value="">Todas las categorías</option>
        {categorias.map(item => <option key={item}>{item}</option>)}
      </select></label>
    </div>
    <p className="bienestar-resultados" role="status">{visibles.length} {visibles.length === 1 ? 'actividad' : 'actividades'}</p>
    {visibles.length ? <ul className="anuncios-bienestar">
      {visibles.map(actividad => <li key={actividad.id}><Anuncio actividad={actividad}
        inscrita={inscripciones.includes(actividad.id)} cambiarInscripcion={cambiarInscripcion} /></li>)}
    </ul> : <div className="bienestar-vacio">
      <p>{modo === 'mis-inscripciones' && !categoria ? 'Todavía no tienes inscripciones.' : 'No hay actividades con estos filtros.'}</p>
      <button type="button" onClick={() => { setModo('todas'); setCategoria(''); }}>Ver todas las actividades</button>
    </div>}
    <p className="bienestar-nota">Actividades, cupos y fotos ilustrativas de demostración.</p>
  </section>;
}
