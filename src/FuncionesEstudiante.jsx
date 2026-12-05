import React, { useState } from 'react';
import { actividadesBienestar, datos } from './datos';
import { documentos, horasSociales, semestres } from './academico';
import { titulosPerfil } from './Perfil';

const normalizar = valor => valor.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
const formatoFecha = new Intl.DateTimeFormat('es-CO', { dateStyle:'medium', timeZone:'UTC' });
const formatoMes = new Intl.DateTimeFormat('es-CO', { month:'long', year:'numeric', timeZone:'UTC' });

const palabrasClave = {
  inicio: ['horario', 'clases', 'próxima clase', 'favoritas', 'agenda personal'],
  matricula: ['matricularme', 'inscripción académica'],
  requisitos: ['documentos', 'subir pdf', 'requisitos de matrícula', 'recibo de pago', 'enviar revisión'],
  registro: ['registro de materias', 'unidades inscritas', 'armar horario', 'buscar materias por semestre', 'inscribir materias'],
  plan: ['malla curricular', 'malla académica', 'prerrequisitos', 'materias pendientes', 'avance créditos'],
  notas: ['calificaciones', 'promedio', 'definitiva', 'cortes', 'boletín', 'simulador de nota', 'parciales'],
  grado: ['cursos para graduarme', 'inglés', 'francés', 'deporte formativo', 'oferta de cursos'],
  bienestar: ['actividades de bienestar', 'talleres', 'eventos en mocoa', 'inscribirme en actividades'],
  propuesta: ['proyecto de grado', 'propuesta de grado', 'tesis', 'convocatoria de grado'],
  ciecyt: ['horas sociales', 'servicio social', 'constancia de horas'],
  servicios: ['trámites en línea'],
  solicitudes: ['habilitar', 'habilitación', 'habilitaciones', 'supletorio', 'aplazamiento', 'certificado', 'radicado', 'trámite', 'nueva solicitud', 'pedir habilitación'],
  paz: ['paz y salvo', 'generar paz y salvo', 'constancia de paz y salvo'],
  'mis-datos': ['perfil', 'datos personales', 'actualizar mis datos', 'identificación'],
  'foto-perfil': ['foto', 'avatar', 'foto de perfil', 'imagen de perfil', 'subir foto de perfil', 'cambiar foto de perfil', 'quitar foto de perfil'],
  'foto-carnet': ['foto del carnet', 'foto de carnet', 'foto de carné', 'subir foto del carnet', 'cambiar foto del carnet', 'quitar foto del carnet'],
  carnet: ['carné', 'carnet estudiantil', 'credencial'],
  calendario: ['calendario', 'fechas académicas', 'exámenes', 'cierre de notas', 'calendario académico'],
  evaluacion: ['encuesta', 'valoración institucional'],
  graduacion: ['graduarme', 'requisitos de graduación', 'qué me falta para graduarme'],
  'mi-agenda': ['mis inscripciones', 'agenda de bienestar', 'actividades inscritas']
};

const palabrasComunes = new Set(['a','al','de','del','el','en','la','las','lo','los','me','mi','mis','para','por','que','quiero','un','una','y']);
const terminos = texto => texto.split(' ').filter(palabra => palabra && !palabrasComunes.has(palabra));

function puntuacion(consulta, nombre, claves = []) {
  const titulo = normalizar(nombre);
  const alias = claves.map(normalizar);
  if (titulo === consulta) return 100;
  if (alias.includes(consulta)) return 95;
  if (titulo.startsWith(consulta)) return 85;
  if (alias.some(item => item.startsWith(consulta))) return 75;
  if (titulo.includes(consulta)) return 65;
  const filtro = terminos(consulta);
  const indice = [titulo, ...alias];
  if (filtro.length && indice.some(frase => {
    const palabras = terminos(frase);
    return filtro.every(termino => palabras.some(palabra => palabra.startsWith(termino)));
  })) return 50;
  return 0;
}

export function BusquedaPortal({ materias, abrir }) {
  const [consulta, setConsulta] = useState('');
  const buscar = normalizar(consulta);
  const pantallas = [
    ['inicio','Inicio'],
    ...Object.entries(datos.modulos).map(([id, item]) => [id,item.titulo]),
    ...Object.entries(titulosPerfil), ['graduacion','Requisitos para graduarme'], ['mi-agenda','Mis inscripciones de Bienestar']
  ];
  const resultados = buscar ? [
    ...pantallas.map(([id,nombre]) => ({ id,nombre })),
    ...materias.map(materia => ({ id:'materia-' + materia.id, nombre:materia.nombre, materia }))
  ].map(item => ({ ...item, puntaje:puntuacion(buscar,item.nombre,palabrasClave[item.id]) }))
    .filter(item => item.puntaje > 0).sort((a,b) => b.puntaje - a.puntaje).slice(0, 8) : [];

  function seleccionar(item) {
    setConsulta('');
    if (item.materia) abrir({ tipo:'materia', materia:item.materia });
    else if (location.hash === '#' + item.id) document.getElementById(item.id)?.focus();
    else location.hash = item.id;
  }

  return <div className="busqueda-portal" onKeyDown={event => {
    if (event.key === 'Escape' && consulta) { event.stopPropagation(); setConsulta(''); event.currentTarget.querySelector('input').focus(); }
  }}>
    <input type="search" aria-label="Buscar en el portal" placeholder="Buscar en el portal" value={consulta}
      onChange={event => setConsulta(event.target.value)} onKeyDown={event => {
        if (event.key === 'Enter' && !event.nativeEvent.isComposing && resultados.length) {
          event.preventDefault();
          seleccionar(resultados[0]);
        }
      }} />
    {buscar && <div className="busqueda-resultados">
      {resultados.length ? <ul aria-label="Resultados de búsqueda">{resultados.map(item => <li key={item.id}>
        {item.materia ? <button onClick={() => seleccionar(item)}>{item.nombre}<small>Asignatura</small></button>
          : <a href={'#' + item.id} onClick={event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault(); seleccionar(item);
          }}>{item.nombre}<small>{item.id.startsWith('foto-') ? 'Mis datos' : 'Pantalla'}</small></a>}
      </li>)}</ul> : <p role="status">Sin coincidencias. Prueba con «habilitar», «foto» o «promedio».</p>}
    </div>}
  </div>;
}

const citasAcademicas = [
  { id:'inicio', fecha:'2026-08-17', tipo:'Fechas académicas', nombre:'Inicio de clases', detalle:'Inicio del periodo 2026-2.' },
  { id:'matricula', fecha:'2026-08-26', tipo:'Fechas académicas', nombre:'Cierre de documentos de matrícula', detalle:'Último día del escenario de demostración.' },
  { id:'evaluaciones', fecha:'2026-11-30', tipo:'Fechas académicas', nombre:'Inicio de evaluaciones finales', detalle:'Las evaluaciones de demostración terminan el 9 de diciembre.' },
  { id:'cierre', fecha:'2026-12-15', tipo:'Fechas académicas', nombre:'Cierre de notas', detalle:'Finaliza el registro de calificaciones del periodo de demostración.' }
];
const dias = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];

export function CalendarioUnificado({ inscripciones, abrir }) {
  const [mes, setMes] = useState(new Date(Date.UTC(2026,11,1)));
  const [filtro, setFiltro] = useState('');
  const [diaActivo, setDiaActivo] = useState(null);
  const anio = mes.getUTCFullYear();
  const indice = mes.getUTCMonth();
  const prefijo = mes.toISOString().slice(0,7);
  const primero = (mes.getUTCDay() + 6) % 7;
  const cantidad = new Date(Date.UTC(anio, indice + 1, 0)).getUTCDate();
  const actividades = actividadesBienestar.filter(item => inscripciones.includes(item.id))
    .map(item => ({ ...item, tipo:'Bienestar', detalle:item.hora + ' · ' + item.lugar }));
  const diasDeMes = Array.from({length:cantidad}, (_, i) => {
    const fecha = prefijo + '-' + String(i + 1).padStart(2,'0');
    const dia = (primero + i) % 7;
    const clases = fecha >= '2026-08-17' && fecha <= '2026-12-09' ? datos.periodos['2026-2']
      .filter(item => item.dia === dia).map(item => ({ ...item, tipo:'Clases', detalle:item.hora + ' · ' + item.salon })) : [];
    return { fecha, eventos:[...citasAcademicas.filter(item => item.fecha === fecha), ...clases,
      ...actividades.filter(item => item.fecha === fecha)].filter(item => !filtro || item.tipo === filtro) };
  });
  const seleccionado = diasDeMes.find(item => item.fecha === diaActivo);
  const cambiarMes = diferencia => { setMes(new Date(Date.UTC(anio,indice + diferencia,1))); setDiaActivo(null); };
  return <section className="academico"><h1>Calendario académico</h1>
    <p className="muted">Periodo de demostración 2026-2 · Selecciona un día para ver sus eventos.</p>
    <div className="academico-panel calendario-unificado">
      <div className="academico-fila"><h2>{formatoMes.format(mes)}</h2><div className="controles">
        <button onClick={() => cambiarMes(-1)}>Mes anterior</button><button onClick={() => cambiarMes(1)}>Mes siguiente</button>
        <label>Mostrar <select value={filtro} onChange={event => setFiltro(event.target.value)}>
          <option value="">Todos</option><option>Clases</option><option>Fechas académicas</option><option>Bienestar</option>
        </select></label>
      </div></div>
      <div className="calendario-cuadricula">
        {dias.map(dia => <strong key={dia}>{dia}</strong>)}
        {Array.from({length:primero}, (_, i) => <span key={'espacio' + i} aria-hidden="true" />)}
        {diasDeMes.map(({fecha,eventos}, i) => <button key={fecha} aria-pressed={diaActivo === fecha}
          aria-label={formatoFecha.format(new Date(fecha)) + ', ' + eventos.length + ' eventos'} onClick={() => setDiaActivo(fecha)}>
          {i + 1}{eventos.length > 0 && <small>{eventos.length}</small>}
        </button>)}
      </div>
    </div>
    {seleccionado && <section className="academico-panel calendario-eventos">
      <h2>{formatoFecha.format(new Date(seleccionado.fecha))}</h2>
      {seleccionado.eventos.length ? <ul>{seleccionado.eventos.map(item => <li key={item.tipo + item.id}>
        <button onClick={() => abrir({ tipo:'informacion', nombre:item.nombre, descripcion:item.tipo + ' · ' + item.detalle })}>{item.nombre}</button>
        <small>{item.tipo} · {item.detalle}</small></li>)}</ul> : <p>Sin eventos para este día y filtro.</p>}
    </section>}
  </section>;
}

export function RequisitosGraduacion({ estado }) {
  const pendientes = datos.periodos['2026-2'];
  const creditosAprobados = semestres.flat().reduce((suma,[,creditos]) => suma + creditos,0);
  const creditosEnCurso = pendientes.reduce((suma,item) => suma + item.creditos,0);
  const horas = horasSociales.filter(item => item.estado === 'Finalizada').reduce((suma,item) => suma + item.horas,0);
  const propuesta = estado.tramites.find(item => item.vista === 'propuesta') || estado.solicitudes.find(item => item.vista === 'propuesta');
  const filas = [
    ['Materias del plan', `${creditosAprobados} de ${creditosAprobados + creditosEnCurso} créditos aprobados. Faltan ${pendientes.length} materias por aprobar.`, 'En curso', 'plan'],
    ['Horas sociales', `${horas} de 60 horas registradas.`, horas >= 60 ? 'Completo' : 'Pendiente', 'ciecyt'],
    ['Cursos requisito', `${estado.cursosGrado.length} inscripciones de demostración. La aprobación de los cursos queda por verificar.`, 'Por verificar', 'grado'],
    ['Propuesta de grado', propuesta ? 'Propuesta registrada: ' + propuesta.asunto : 'Todavía no hay una propuesta registrada.', propuesta ? 'Radicada' : 'Pendiente', 'propuesta'],
    ['Paz y salvo', 'Consulta el formulario para preparar tu documento de demostración.', 'Por verificar', 'paz']
  ];
  return <section className="academico"><h1>Requisitos para graduarme</h1><p className="muted">Consulta el avance del perfil de demostración y abre el módulo de cada requisito.</p>
    <div className="academico-lista">{filas.map(([titulo,detalle,estado,ruta]) => <article key={ruta} className="academico-panel academico-fila">
      <div><h2>{titulo}</h2><p>{detalle}</p></div><span className="estado">{estado}</span>
      <a href={'#' + ruta} aria-label={'Abrir módulo de ' + titulo}>Abrir módulo</a>
    </article>)}</div>
  </section>;
}

export function MatriculaDemo({ adjuntos, actualizar, avisar }) {
  const [abierto, setAbierto] = useState(false);
  const [enviado, setEnviado] = useState(Boolean(adjuntos.enviados));
  const obligatorios = documentos.filter(([, , requerido]) => requerido);
  const completos = obligatorios.every(([nombre], i) => i === 0 || adjuntos[nombre]);
  function adjuntar(event, nombre) {
    const [archivo] = event.target.files;
    event.target.value = '';
    if (!archivo) return;
    if (archivo.type !== 'application/pdf' || archivo.size > 1.5 * 1024 * 1024) {
      avisar('Elige un PDF de hasta 1,5 MB.');
      return;
    }
    actualizar({ ...adjuntos, [nombre]:archivo.name, enviados:false });
    setEnviado(false);
    avisar('Documento registrado para el escenario de prueba.');
  }
  return <section className="academico-panel escenario-matricula">
    <h2>Escenario de carga de documentos</h2>
    <p>Puedes probar un periodo abierto. El navegador guarda el nombre del archivo para simular el trámite.</p>
    <button type="button" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>{abierto ? 'Cerrar escenario' : 'Probar periodo abierto'}</button>
    {abierto && <div className="academico-lista escenario-documentos">
      {obligatorios.map(([nombre,,], i) => <article className="academico-panel" key={nombre}>
        <div className="academico-fila"><h3>{nombre}</h3><span className="estado">{i === 0 ? 'Aprobado'
          : enviado ? 'En revisión' : adjuntos[nombre] ? 'Listo para enviar' : i === 1 ? 'Requiere corrección' : 'Pendiente'}</span></div>
        {i === 1 && !adjuntos[nombre] && <p className="academico-aviso">Observación de prueba: el recibo anterior no se puede leer. Adjunta una copia legible.</p>}
        {adjuntos[nombre] && <p className="muted">{adjuntos[nombre]}</p>}
        {i > 0 && !enviado && <label className="academico-campo">Adjuntar PDF de {nombre}<input type="file" accept=".pdf,application/pdf" onChange={event => adjuntar(event,nombre)} /></label>}
      </article>)}
      <button className="primario" disabled={!completos || enviado} onClick={() => {
        actualizar({ ...adjuntos, enviados:true }); setEnviado(true); avisar('Documentos enviados a revisión en la simulación.');
      }}>Enviar para revisión</button>
    </div>}
  </section>;
}

const etapas = ['Radicada','En revisión','Resuelta'];
const mensajesEstado = [
  'Recibimos tu solicitud.',
  'Tu solicitud está en revisión.',
  'Tu solicitud fue atendida.'
];

export function ProgresoSolicitud({ estado }) {
  const actual = Math.max(0, etapas.indexOf(estado));
  return <div className="solicitud-progreso" data-resuelta={actual === etapas.length - 1}>
    <p className="solicitud-mensaje"><strong>{mensajesEstado[actual]}</strong> <small>Etapa {actual + 1} de {etapas.length}</small></p>
    <ol aria-label="Avance de la solicitud">
      {etapas.map((etapa, i) => <li key={etapa} aria-current={i === actual ? 'step' : undefined}
        data-paso={i < actual || actual === etapas.length - 1 ? 'completo' : i === actual ? 'actual' : 'pendiente'}>
        <span className="solicitud-segmento" aria-hidden="true" />
        <span><b aria-hidden="true">{i < actual || actual === etapas.length - 1 ? '✓' : i + 1}</b>{etapa}</span>
      </li>)}
    </ol>
  </div>;
}

export function TarjetasSolicitudes({ registros, abrir }) {
  return <ul className="solicitudes-tarjetas">
    {registros.map(item => <li key={item.id}><article className="academico-panel solicitud-tarjeta">
      <div className="academico-fila"><div><p className="solicitud-radicado">{item.id} · {item.modalidad}</p><h3>{item.asunto}</h3></div>
        <button onClick={() => abrir({ tipo:'tramite', nombre:item.asunto, tramite:item })}>Ver detalle</button></div>
      <ProgresoSolicitud estado={item.estado} />
    </article></li>)}
  </ul>;
}

export function HistorialTramite({ registro }) {
  const actual = Math.max(0, etapas.indexOf(registro.estado));
  return <><p>{registro.modalidad} · {registro.id}</p><p>{registro.descripcion}</p>
    {registro.vista === 'solicitudes' && <ProgresoSolicitud estado={registro.estado} />}
    <ol className="historial-tramite">{etapas.map((etapa, i) => {
      const evento = registro.historial?.find(item => item.estado === etapa);
      return <li key={etapa} data-estado={i < actual ? 'completo' : i === actual ? 'actual' : 'pendiente'}
        aria-current={i === actual ? 'step' : undefined}><strong>{etapa}</strong>
        {evento && <><time dateTime={evento.fecha}>{formatoFecha.format(new Date(evento.fecha))}</time><p>{evento.observacion}</p></>}
      </li>;
    })}</ol>
  </>;
}
