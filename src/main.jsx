import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { actividadesBienestar, datos } from './datos';
import Bienestar from './Bienestar';
import RegistroUnidades from './RegistroUnidades';
import ResumenInicio from './ResumenInicio';
import { crucesConHorario } from './agenda';
import { CentroNotificaciones, generarNotificaciones } from './Notificaciones';
import { Carnet, DatosEstudiante, Evaluacion, MenuPerfil, titulosPerfil } from './Perfil';
import { CursosGrado, Horas, Notas, PazSalvo, Plan, Requisitos, Tramites } from './VistasAcademicas';
import './estilos.css';
import './funciones-estudiante.css';
import { BusquedaPortal, CalendarioUnificado, HistorialTramite, MatriculaDemo, RequisitosGraduacion } from './FuncionesEstudiante';
import { solicitudesDemo } from './academico';
import logo from './assets/uniputumayo.png';

const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const clave = 'sigedin-estudiante-v3';
const inicial = { periodo: '2026-2', tema: 'claro', favoritas: [], solicitudes: [], inscripcionesBienestar: [], cursosGrado: [], tramites: [], fotoPerfil: null, fotoCarnet: null, adjuntosMatricula: {}, registroUnidades: { ids: [], confirmado: false }, notificacionesVistas: [] };
const { modulos, estudiante } = datos;

function leerEstado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave)) ?? {};
    if (Object.hasOwn(guardado, 'fotoPerfil') && !Object.hasOwn(guardado, 'fotoCarnet')) {
      return { ...inicial, ...guardado, fotoCarnet:guardado.fotoPerfil, fotoPerfil:null };
    }
    return { ...inicial, ...guardado };
  } catch {
    return inicial;
  }
}

function leerRuta() {
  const ruta = location.hash.slice(1);
  return (['mi-agenda','graduacion'].includes(ruta) || Object.hasOwn(modulos, ruta) || Object.hasOwn(titulosPerfil, ruta)) ? ruta : 'inicio';
}

function Enlace({ id, vista, onClick }) {
  const modulo = modulos[id];
  return <a href={'#' + id} aria-current={(vista === id || (vista === 'mi-agenda' && id === 'bienestar')) ? 'page' : undefined} onClick={onClick}>
    {modulo?.titulo || 'Inicio'}
  </a>;
}

function Menu({ vista, abierto, cerrar }) {
  const padre = modulos[vista]?.padre;
  const [grupos, setGrupos] = useState({});
  return <aside id="lateral" className={abierto ? 'abierto' : ''}>
    <div className="marca"><img src={logo} alt="UniPutumayo · Institución Universitaria del Putumayo" /></div>
    <nav aria-label="Módulos académicos">
      <Enlace id="inicio" vista={vista} onClick={cerrar} />
      {Object.entries(modulos).filter(([, modulo]) => !modulo.padre).map(([id, modulo]) =>
        modulo.hijos ? <details key={id} open={grupos[id] ?? (padre === id)}>
          <summary onClick={event => {
            event.preventDefault();
            setGrupos(anterior => ({ ...anterior, [id]: !(anterior[id] ?? (padre === id)) }));
          }}>{modulo.titulo}</summary>
          {modulo.hijos.map(hijo => <Enlace key={hijo} id={hijo} vista={vista} onClick={cerrar} />)}
        </details> : <Enlace key={id} id={id} vista={vista} onClick={cerrar} />
      )}
    </nav>
    <p className="demo">Simulación académica</p>
  </aside>;
}

function Periodo({ valor, cambiar }) {
  return <><label htmlFor="periodo">Periodo</label>
    <select id="periodo" value={valor} onChange={event => cambiar(event.target.value)}>
      {Object.keys(datos.periodos).map(id => <option key={id}>{id}</option>)}
    </select></>;
}

function Inicio({ estado, materias, periodo, abrir }) {
  const [filtrar, setFiltrar] = useState(false);
  const visibles = materias.filter(materia => !filtrar || estado.favoritas.includes(materia.id));
  const franjas = [...new Set(visibles.map(materia => materia.hora))].sort();
  function clases(indice, hora) {
    return visibles.filter(materia => materia.dia === indice && (!hora || materia.hora === hora)).map(materia =>
      <button key={materia.id} className="clase" style={{ '--acento': materia.color }}
        onClick={() => abrir({ tipo:'materia', materia })}>
        <strong>{materia.nombre}{estado.favoritas.includes(materia.id) && ' ★'}</strong><small>{materia.salon}</small>
      </button>);
  }
  const creditos = materias.reduce((total, materia) => total + materia.creditos, 0);
  return <>
    <section className="hero">
      <h1>Hola, {estudiante.nombre.split(' ')[0]}</h1>
      <p>{estudiante.programa} · Semestre {estudiante.semestre}</p>
      <small>Estado: Matriculada · {materias.length} asignaturas · {creditos} créditos</small>
      <a className="hero-perfil" href="#mis-datos">Consultar mis datos</a>
    </section>
    <ResumenInicio estado={estado} materias={materias} abrir={abrir} />
    <section className="panel" aria-labelledby="horario">
      <div className="titulo-panel"><h2 id="horario">Horario semanal</h2>
        <div className="controles">{periodo}
          <button onClick={() => window.print()}>Imprimir / PDF</button>
          <button aria-pressed={filtrar} onClick={() => setFiltrar(!filtrar)}>{filtrar ? 'Ver todas' : 'Ver favoritas'}</button>
        </div>
      </div>
      {franjas.length ? <>
        <div className="horario-tabla"><table aria-label="Horario semanal por día y hora">
          <thead><tr><th scope="col">Hora</th>{dias.map((dia, i) => <th scope="col" key={dia}>{dia}{new Date().getDay() === i + 1 && ' · hoy'}</th>)}</tr></thead>
          <tbody>{franjas.map(hora => <tr key={hora}><th scope="row">{hora}</th>
            {dias.map((dia, i) => <td key={dia}>{clases(i, hora)}</td>)}</tr>)}</tbody>
        </table></div>
        <div className="semana horario-movil">{dias.map((dia, i) => <section className="dia" key={dia}><h3>{dia}</h3>
          {franjas.map(hora => {
            const botones = clases(i, hora);
            return botones.length ? <div key={hora}><small>{hora}</small>{botones}</div> : null;
          })}
        </section>)}</div>
      </> : <p className="muted">No hay asignaturas favoritas para este periodo.</p>}
    </section>
  </>;
}

function Accesos({ vista }) {
  const modulo = modulos[vista];
  return <section className="academico"><h1>{modulo.titulo}</h1>
    <div className="academico-panel accesos">{modulo.hijos.map(id => <Enlace key={id} id={id} />)}</div>
  </section>;
}

function Campos({ valores }) {
  return <dl>{valores.map(([nombre, valor]) =>
    <React.Fragment key={nombre}><dt>{nombre}</dt><dd>{valor}</dd></React.Fragment>)}</dl>;
}

function Detalle({ registro, cerrar, favoritas, favorito }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialogo = ref.current;
    if (registro && !dialogo.open) dialogo.showModal();
    if (!registro && dialogo.open) dialogo.close();
  }, [registro]);

  const materia = registro?.materia;
  const titulo = materia?.nombre ?? registro?.nombre ?? (registro?.tipo === 'perfil' ? 'Mi perfil' : 'Ayuda del portal');
  return <dialog ref={ref} className={registro?.tipo === 'documento' ? 'documento' : undefined} onClose={cerrar} aria-labelledby="titulo-detalle">
    {registro && <>
      <button className="cerrar no-imprimir" aria-label="Cerrar detalle" onClick={cerrar}>×</button>
      <h2 id="titulo-detalle">{titulo}</h2>
      {materia ? <>
        <Campos valores={[
          ['Docente', materia.docente], ['Salón', materia.salon],
          ['Horario', dias[materia.dia] + ', ' + materia.hora],
          ['Créditos', materia.creditos], ['Nota parcial', materia.nota + ' / 5,0']
        ]} />
        <button className="primario" onClick={() => favorito(materia.id)}>
          {favoritas.includes(materia.id) ? 'Quitar de favoritas' : 'Añadir a favoritas'}
        </button>
      </> : registro.tipo === 'perfil' ? <Campos valores={[
        ['Nombre', estudiante.nombre], ['Código', estudiante.codigo],
        ['Programa', estudiante.programa], ['Semestre', estudiante.semestre]
      ]} /> : registro.tipo === 'ayuda' ? <p>Selecciona un módulo o periodo para consultar los registros de demostración. Desde Inicio puedes abrir una asignatura y marcarla como favorita.</p>
      : registro.tipo === 'tramite' ? <HistorialTramite registro={registro.tramite} />
      : <><p>{registro.descripcion}</p>
        {registro.tipo === 'documento' && <>
          <p><strong>Documento de demostración · Sin validez oficial</strong></p>
          <button className="primario no-imprimir" onClick={() => window.print()}>Imprimir / Guardar PDF</button>
        </>}
      </>}
    </>}
  </dialog>;
}

function App() {
  const [estado, setEstado] = useState(leerEstado);
  const [vista, setVista] = useState(leerRuta);
  const [menu, setMenu] = useState(false);
  const [sesionActiva, setSesionActiva] = useState(true);
  const [detalle, setDetalle] = useState(null);
  const [aviso, setAviso] = useState('');
  const controlMenu = useRef(null);
  const contenido = useRef(null);
  const materias = datos.periodos[estado.periodo];
  const notificaciones = useMemo(() => generarNotificaciones(estado), [
    estado.inscripcionesBienestar, estado.cursosGrado, estado.tramites, estado.adjuntosMatricula
  ]);

  useEffect(() => {
    const navegar = () => {
      if (location.hash === '#contenido') return;
      setVista(leerRuta());
      setDetalle(null);
      setMenu(false);
    };
    window.addEventListener('hashchange', navegar);
    return () => window.removeEventListener('hashchange', navegar);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.tema = estado.tema;
    try { localStorage.setItem(clave, JSON.stringify(estado)); }
    catch { setAviso('El navegador no pudo guardar los cambios localmente.'); }
  }, [estado]);

  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(''), 3500);
    return () => clearTimeout(id);
  }, [aviso]);

  function favorito(id) {
    setEstado(anterior => ({ ...anterior, favoritas: anterior.favoritas.includes(id)
      ? anterior.favoritas.filter(item => item !== id) : [...anterior.favoritas, id] }));
    setDetalle(null);
    setAviso('Lista de favoritas actualizada.');
  }

  function crearTramite(campos) {
    const prefijo = vista === 'propuesta' ? 'PG' : 'SOL';
    const id = prefijo + '-' + String(estado.tramites.length + 1).padStart(3, '0');
    const registro = { ...campos, id, vista, estado:'Radicada',
      historial:[{ estado:'Radicada', fecha:new Date().toISOString(), observacion:'Registro recibido en la simulación.' }] };
    setEstado(anterior => ({ ...anterior, tramites:[registro, ...anterior.tramites] }));
    setAviso('Registro guardado · ' + id);
  }

  function cambiarCurso(id) {
    const inscrito = estado.cursosGrado.includes(id);
    setEstado(anterior => ({ ...anterior, cursosGrado:inscrito
      ? anterior.cursosGrado.filter(item => item !== id) : [...new Set([...anterior.cursosGrado, id])] }));
    setAviso(inscrito ? 'Inscripción al curso cancelada.' : 'Inscripción al curso confirmada.');
  }

  function cambiarInscripcion(id) {
    const actividad = actividadesBienestar.find(item => item.id === id);
    if (!actividad || actividad.cumplida || actividad.cupos <= 0) return;
    const inscrita = estado.inscripcionesBienestar.includes(id);
    if (!inscrita) {
      const cruces = crucesConHorario(actividad);
      if (cruces.length && !window.confirm('Esta actividad coincide con ' + cruces.map(item => item.nombre).join(', ') + '. ¿Quieres inscribirte de todos modos?')) return;
    }
    setEstado(anterior => ({ ...anterior, inscripcionesBienestar: inscrita
      ? anterior.inscripcionesBienestar.filter(item => item !== id)
      : [...new Set([...anterior.inscripcionesBienestar, id])] }));
    setAviso(inscrita ? 'Inscripción cancelada.' : 'Inscripción confirmada.');
  }

  const selector = <Periodo valor={estado.periodo} cambiar={periodo => setEstado(anterior => ({ ...anterior, periodo }))} />;
  const tramites = [
    ...estado.tramites,
    ...solicitudesDemo,
    ...estado.solicitudes.map(item => ({ ...item, id:'Anterior-' + item.periodo + '-' + item.id,
      convocatoria:item.periodo, descripcion:item.materia, modalidad:'Registro anterior', estado:'Radicada' }))
  ].filter(item => item.vista === vista);
  function actualizarPerfil(cambios) {
    setEstado(anterior => ({ ...anterior, ...cambios }));
  }

  function reiniciar() {
    if (window.confirm('¿Restablecer los datos de demostración de SIGEDIN en este navegador?')) {
      try { localStorage.removeItem(clave); }
      catch { setAviso('El navegador no permitió restablecer los datos.'); return; }
      location.reload();
    }
  }

  const vistas = {
    ...Object.fromEntries(['mis-datos','foto-perfil','foto-carnet'].map(id => [id,
      <DatosEstudiante estado={estado} actualizar={actualizarPerfil} avisar={setAviso} destino={id.startsWith('foto-') ? id : undefined} />
    ])),
    carnet:<Carnet foto={estado.fotoCarnet} />,
    calendario:<CalendarioUnificado inscripciones={estado.inscripcionesBienestar} abrir={setDetalle} />,
    graduacion:<RequisitosGraduacion estado={estado} />,
    evaluacion:<Evaluacion enviada={estado.evaluacionDemo} enviar={evaluacionDemo => {
      actualizarPerfil({ evaluacionDemo });
      setAviso('Valoración de prueba guardada.');
    }} />,
    inicio:<Inicio estado={estado} materias={materias} periodo={selector} abrir={setDetalle} />,
    'mi-agenda':<Bienestar key="agenda" agendaInicial inscripciones={estado.inscripcionesBienestar} cambiarInscripcion={cambiarInscripcion} />,
    bienestar:<Bienestar key="oferta"  inscripciones={estado.inscripcionesBienestar} cambiarInscripcion={cambiarInscripcion} />,
    requisitos:<Requisitos abrir={setDetalle} escenario={<MatriculaDemo adjuntos={estado.adjuntosMatricula}
      actualizar={adjuntosMatricula => actualizarPerfil({ adjuntosMatricula })} avisar={setAviso} />} />,
    registro:<RegistroUnidades guardado={estado.registroUnidades}
      guardar={registroUnidades => actualizarPerfil({ registroUnidades })} avisar={setAviso} />,
    plan:<Plan abrir={setDetalle} registro={estado.registroUnidades} />,
    notas:<Notas periodo={selector} materias={materias} activo={estado.periodo === '2026-2'} abrir={setDetalle} />,
    grado:<CursosGrado inscritos={estado.cursosGrado} actualizar={cambiarCurso} />,
    propuesta:<Tramites key="propuesta" propuesta registros={tramites} crear={crearTramite} abrir={setDetalle} />,
    ciecyt:<Horas abrir={setDetalle} />,
    solicitudes:<Tramites key="solicitudes" registros={tramites} crear={crearTramite} abrir={setDetalle} />,
    paz:<PazSalvo abrir={setDetalle} />
  };
  if (!sesionActiva) return <main><section className="academico-panel academico-estrecho">
    <h1>Sesión de demostración cerrada</h1><button className="primario" onClick={() => {
      location.hash = 'inicio';
      setSesionActiva(true);
    }}>Volver al portal</button>
  </section></main>;

  return <div
    onKeyDown={event => {
      if (event.key === 'Escape' && menu) { setMenu(false); controlMenu.current.focus(); }
    }}>
    <a className="skip" href="#contenido">Saltar al contenido</a>
    <Menu vista={vista} abierto={menu} cerrar={() => { setMenu(false); contenido.current.focus(); }} />
    <div className="pagina">
      <header>
        <button id="abrir" ref={controlMenu} aria-controls="lateral" aria-expanded={menu} onClick={() => setMenu(!menu)}>Menú</button>
        <strong>{['bienestar','mi-agenda'].includes(vista) ? 'Actividades de Bienestar' : vista === 'graduacion' ? 'Requisitos para graduarme' : titulosPerfil[vista] || modulos[vista]?.titulo || 'Inicio'}</strong>
        <div className="acciones">
          <BusquedaPortal key={vista} materias={materias} abrir={setDetalle} />
          <CentroNotificaciones notificaciones={notificaciones} vistas={estado.notificacionesVistas}
            marcarVistas={notificacionesVistas => actualizarPerfil({ notificacionesVistas })} />
          <button onClick={() => setEstado(anterior => ({ ...anterior, tema: anterior.tema === 'claro' ? 'oscuro' : 'claro' }))}>
            {estado.tema === 'claro' ? 'Tema oscuro' : 'Tema claro'}
          </button>
          <MenuPerfil foto={estado.fotoPerfil} reiniciar={reiniciar} salir={() => setSesionActiva(false)} />
        </div>
      </header>
      <main id="contenido" ref={contenido} tabIndex={-1}>
        {vistas[vista] || <Accesos vista={vista} />}
      </main>
    </div>
    <button className="ayuda" onClick={() => setDetalle({ tipo: 'ayuda' })}>Ayuda</button>
    <Detalle registro={detalle} cerrar={() => setDetalle(null)}
      favoritas={estado.favoritas} favorito={favorito} />
    <div className="aviso" role="status">{aviso}</div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
