import React, { useState } from 'react';
import { datos } from './datos';
import { prerrequisitos } from './academico';
import { disponibilidad, diasRegistro, limiteCreditos, ofertaRegistro, periodoRegistro } from './ofertaRegistro';
import './registro-unidades.css';

const filtrosIniciales = { texto:'', estado:'', tipo:'', grupo:'', sede:'', dia:'', jornada:'', creditos:'' };
const normalizar = texto => texto.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu,'').trim();

function Filtro({ titulo, nombre, opciones, filtros, cambiar, todos = 'Todos' }) {
  return <label className="academico-campo">{titulo}
    <select value={filtros[nombre]} onChange={event => cambiar(nombre,event.target.value)}>
      <option value="">{todos}</option>
      {opciones.map(opcion => Array.isArray(opcion)
        ? <option key={opcion[0]} value={opcion[0]}>{opcion[1]}</option>
        : <option key={opcion}>{opcion}</option>)}
    </select>
  </label>;
}

const semestresDisponibles = [...new Set(ofertaRegistro.map(item => item.semestre))];

function PestanasSemestre({ semestre, cambiar }) {
  return <div className="registro-semestres" role="tablist" aria-label="Semestres" onKeyDown={event => {
    const actual = semestresDisponibles.indexOf(semestre);
    const ultimo = semestresDisponibles.length - 1;
    const siguiente = { ArrowRight:(actual + 1) % semestresDisponibles.length,
      ArrowLeft:(actual + ultimo) % semestresDisponibles.length, Home:0, End:ultimo }[event.key];
    if (siguiente === undefined) return;
    event.preventDefault();
    cambiar(semestresDisponibles[siguiente]);
    event.currentTarget.querySelectorAll('[role="tab"]')[siguiente].focus();
  }}>
    {semestresDisponibles.map(item => <button type="button" key={item} id={'registro-semestre-' + item}
      role="tab" aria-selected={item === semestre} aria-controls="registro-materias" tabIndex={item === semestre ? 0 : -1}
      onClick={() => cambiar(item)}>Semestre {item}</button>)}
  </div>;
}

function Catalogo({ semestre, filtros, cambiar, limpiar, seleccion, agregar }) {
  const [avanzados,setAvanzados] = useState(false);
  const visibles = ofertaRegistro.filter(grupo => {
    const agregado = seleccion.some(item => item.id === grupo.id);
    const estado = grupo.aprobada ? 'Aprobada' : agregado ? 'Seleccionada' : grupo.cupos > 0 ? 'Con cupos' : 'Sin cupos';
    const turno = grupo.hora ? Number(grupo.hora.slice(0,2)) < 12 ? 'Mañana' : Number(grupo.hora.slice(0,2)) < 18 ? 'Tarde' : 'Noche' : '';
    const texto = normalizar([grupo.nombre, grupo.codigo, grupo.docente, grupo.sede].filter(Boolean).join(' '));
    return normalizar(filtros.texto).split(/\s+/).every(palabra => texto.includes(palabra))
      && grupo.semestre === semestre
      && (!filtros.estado || estado === filtros.estado) && (!filtros.tipo || grupo.tipo === filtros.tipo)
      && (!filtros.grupo || grupo.grupo === filtros.grupo) && (!filtros.sede || grupo.sede === filtros.sede)
      && (!filtros.dia || grupo.dia === Number(filtros.dia)) && (!filtros.jornada || turno === filtros.jornada)
      && (!filtros.creditos || grupo.creditos === Number(filtros.creditos));
  });
  const varios = { filtros,cambiar };
  return <>
    <section className="academico-panel registro-filtros" aria-label="Filtros de materias">
      <div className="registro-filtros-grilla">
        <label className="academico-campo registro-busqueda">Buscar por materia, código o docente
          <input type="search" value={filtros.texto} onChange={event => cambiar('texto',event.target.value)} placeholder="Ej. Frontend o TD601" />
        </label>
        <Filtro {...varios} titulo="Estado" nombre="estado" opciones={['Con cupos','Sin cupos','Seleccionada','Aprobada']} />
        {avanzados && <>
          <Filtro {...varios} titulo="Tipo" nombre="tipo" opciones={['Obligatoria','Electiva']} />
          <Filtro {...varios} titulo="Grupo" nombre="grupo" opciones={['A','B']} />
          <Filtro {...varios} titulo="Sede" nombre="sede" opciones={['Mocoa','Sibundoy']} todos="Todas" />
          <Filtro {...varios} titulo="Día" nombre="dia" opciones={diasRegistro.map((dia,i) => [i,dia])} />
          <Filtro {...varios} titulo="Jornada" nombre="jornada" opciones={['Mañana','Tarde','Noche']} todos="Todas" />
          <Filtro {...varios} titulo="Créditos" nombre="creditos" opciones={[1,2,3,4]} />
        </>}
      </div>
      <div className="controles">
        <button type="button" aria-expanded={avanzados} onClick={() => setAvanzados(!avanzados)}>{avanzados ? 'Ocultar filtros adicionales' : 'Más filtros'}</button>
        <button type="button" onClick={limpiar}>Limpiar filtros</button>
        <span className="muted" role="status">{visibles.length} {visibles.length === 1 ? 'resultado' : 'resultados'}</span>
      </div>
    </section>
    {visibles.length ? <div className="registro-oferta">
      {visibles.map(grupo => {
        const elegido = seleccion.some(item => item.id === grupo.id);
        const impedimento = disponibilidad(grupo,seleccion);
        const requisitos = prerrequisitos[grupo.nombre] || [];
        return <article className="registro-unidad" key={grupo.id}>
          <div className="registro-unidad-texto">
            <h3>{grupo.nombre}</h3>
            <p className="muted">{grupo.codigo} · {grupo.creditos} cr.{grupo.hora ? ' · ' + diasRegistro[grupo.dia] + ' ' + grupo.hora : ''}</p>
            <details><summary>Detalles</summary>
              {grupo.hora && <p>{grupo.docente} · {grupo.sede} · {grupo.salon} · {grupo.cupos} cupos de prueba</p>}
              {requisitos.length ? <p>Prerrequisitos: {requisitos.join(', ')}.</p> : <p>Sin prerrequisitos.</p>}
            </details>
          </div>
          <div className="registro-unidad-acciones">
            {grupo.aprobada ? <span className="estado">Aprobada</span>
              : elegido ? <span className="estado">Seleccionada · Grupo {grupo.grupo}</span>
              : <>
                <button className="primario" type="button" disabled={Boolean(impedimento)} onClick={() => agregar(grupo)}>Agregar grupo {grupo.grupo}</button>
                {impedimento && <small className="muted">{impedimento}</small>}
              </>}
          </div>
        </article>;
      })}
    </div> : <p className="academico-vacio">No hay materias que coincidan con los filtros.</p>}
  </>;
}

export default function RegistroUnidades({ guardado, guardar, avisar }) {
  const [filtros,setFiltros] = useState(filtrosIniciales);
  const [vista,setVista] = useState('oferta');
  const [semestre,setSemestre] = useState(datos.estudiante.semestre);
  const seleccion = guardado.ids.map(id => ofertaRegistro.find(item => item.id === id)).filter(Boolean);
  const creditos = seleccion.reduce((suma,item) => suma + item.creditos,0);
  const cambiar = (nombre, valor) => setFiltros(anterior => ({ ...anterior, [nombre]:valor }));
  function agregar(grupo) {
    const motivo = disponibilidad(grupo,seleccion);
    if (motivo || guardado.ids.includes(grupo.id)) return;
    guardar({ ids:[...guardado.ids,grupo.id], confirmado:false });
    avisar(grupo.nombre + ' se agregó a tu horario de prueba.');
  }
  return <section className="academico registro-vista">
    <div className="academico-fila"><div><h1>Registro de unidades y horario</h1>
      <p className="muted">Tecnología en Desarrollo de Software · Periodo {periodoRegistro}</p></div>
      <a href="#plan">Ver Plan de Estudios</a>
    </div>
    <div className="academico-panel academico-resumen registro-resumen"><div>
      <strong>{creditos} de {limiteCreditos} créditos seleccionados</strong>
      <p>{seleccion.length} {seleccion.length === 1 ? 'unidad' : 'unidades'} · {guardado.confirmado ? 'Registro de prueba confirmado' : 'Borrador de registro'}</p>
      <progress value={creditos} max={limiteCreditos} aria-label="Créditos del horario de prueba" />
    </div><span className="estado">Simulación local</span></div>
    <div className="controles registro-tabs" role="group" aria-label="Vistas de registro">
      <button type="button" aria-pressed={vista === 'oferta'} onClick={() => setVista('oferta')}>Buscar materias</button>
      <button type="button" aria-pressed={vista === 'horario'} onClick={() => setVista('horario')}>Mi horario ({seleccion.length})</button>
    </div>
    {vista === 'oferta' ? <>
      <PestanasSemestre semestre={semestre} cambiar={setSemestre} />
      <div id="registro-materias" role="tabpanel" aria-labelledby={'registro-semestre-' + semestre}>
        <Catalogo semestre={semestre} filtros={filtros} cambiar={cambiar}
          limpiar={() => setFiltros(filtrosIniciales)} seleccion={seleccion} agregar={agregar} />
      </div>
    </>
      : <section className="academico-panel registro-horario">
        <h2>Mi horario de prueba</h2>
        {seleccion.length ? <>
          <div className="registro-semana">{diasRegistro.map((dia,i) => {
            const clases = seleccion.filter(item => item.dia === i).sort((a,b) => a.hora.localeCompare(b.hora));
            return clases.length > 0 && <section key={dia}><h3>{dia}</h3><ul>{clases.map(grupo => <li key={grupo.id}>
              <strong>{grupo.nombre}</strong><p>{grupo.hora} · Grupo {grupo.grupo} · {grupo.sede}</p>
              <button type="button" aria-label={'Quitar ' + grupo.nombre} onClick={() => guardar({ ids:guardado.ids.filter(id => id !== grupo.id), confirmado:false })}>Quitar</button>
            </li>)}</ul></section>;
          })}</div>
          <button type="button" className="primario" disabled={guardado.confirmado} onClick={() => {
            guardar({ ...guardado, confirmado:true });
            avisar('Registro de prueba confirmado en este navegador.');
          }}>{guardado.confirmado ? 'Horario confirmado' : 'Confirmar registro de prueba'}</button>
        </> : <p>Agrega materias de la oferta para armar tu horario.</p>}
      </section>}
  </section>;
}
