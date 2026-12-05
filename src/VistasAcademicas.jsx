import { ofertaRegistro } from './ofertaRegistro';
import { TarjetasSolicitudes } from './FuncionesEstudiante';
import React, { useState } from 'react';
import { datos } from './datos';
import { convocatorias, documentos, horasSociales, ofertaGrado, prerrequisitos, semestres } from './academico';
import './academico.css';
import SimuladorNota, { pesosNotas } from './SimuladorNota';

const estudiante = datos.estudiante;
const total = (items, campo) => items.reduce((suma, item) => suma + item[campo], 0);
const numero = valor => Number(valor.toFixed(2)).toLocaleString('es-CO');
const nombresSemestres = ['Primero','Segundo','Tercero','Cuarto','Quinto','Sexto'];

function Tabla({ titulo, columnas, filas }) {
  return <div className="academico-tabla" tabIndex={0} aria-label={titulo}>
    <table aria-label={titulo}><thead><tr>{columnas.map(columna => <th scope="col" key={columna}>{columna}</th>)}</tr></thead>
      <tbody>{filas.map(({ id, celdas }) => <tr key={id}>{celdas.map((celda, indice) => <td key={columnas[indice]}>{celda}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

function Progreso({ valor, maximo, etiqueta }) {
  return <progress value={valor} max={maximo} aria-label={etiqueta} />;
}

export function Requisitos({ abrir, escenario }) {
  const aprobados = documentos.filter(([, , aprobado]) => aprobado).length;
  return <section className="academico">
    <h1>Requisitos de matrícula</h1><p className="muted">{estudiante.programa} · 2026-2 · Sexto semestre</p>
    <div className="academico-panel academico-resumen"><div><strong>{aprobados} de {aprobados}</strong><p>Documentos obligatorios aprobados</p>
      <Progreso valor={aprobados} maximo={aprobados} etiqueta="Documentos obligatorios aprobados" /></div><span className="estado">Aprobado</span></div>
    <p className="academico-aviso">El cargue está cerrado para el periodo de demostración.</p>
    <div className="academico-lista">{documentos.map(([nombre, ayuda, aprobado]) =>
      <article className="academico-panel academico-fila" key={nombre}><div><h2>{nombre}</h2><p className="muted">{ayuda}</p></div>
        <span className="estado" data-neutro={!aprobado}>{aprobado ? 'Aprobado' : 'Opcional · sin cargar'}</span>
        {aprobado && <button onClick={() => abrir({ tipo:'documento', nombre, descripcion:'Registro de demostración · Aprobado para el periodo 2026-2.' })}>Ver constancia</button>}
      </article>)}</div>
    {escenario}
  </section>;
}

function RequisitosUnidad({ unidad, estados }) {
  const requisitos = prerrequisitos[unidad] || [];
  if (!requisitos.length) return <span className="muted">Sin prerrequisitos</span>;
  return <details className="requisitos-unidad">
    <summary>{requisitos.length} {requisitos.length === 1 ? 'prerrequisito' : 'prerrequisitos'}</summary>
    <ul>{requisitos.map(nombre => <li key={nombre}><strong>{nombre}</strong>
      <small>{estados.get(nombre) === 'Aprobada' ? 'Cumplido · Aprobada' : 'Por cumplir · ' + (estados.get(nombre) || 'Pendiente')}</small>
    </li>)}</ul>
  </details>;
}

function AvancePlan({ unidades }) {
  const segmentos = [
    { estado:'Aprobada', etiqueta:'Aprobados', color:'aprobado' },
    { estado:'En curso', etiqueta:'En curso', color:'encurso' },
    { estado:'Pendiente', etiqueta:'Por cursar', color:'pendiente' }
  ].map(segmento => {
    const materias = unidades.filter(item => item.estado === segmento.estado);
    return { ...segmento, materias:materias.length, creditos:total(materias, 'creditos') };
  });
  const [aprobados, enCurso, pendientes] = segmentos;
  const creditos = total(segmentos, 'creditos');
  const avance = Math.round(100 * aprobados.creditos / creditos);
  const porAprobar = enCurso.materias + pendientes.materias;
  return <section className="academico-panel plan-avance" aria-labelledby="plan-avance">
    <div className="plan-avance-cabecera"><h2 id="plan-avance">Avance académico</h2><p>{porAprobar} materias por aprobar</p></div>
    <div className="plan-cifras">
      <div className="plan-anillo" role="img" aria-label={avance + ' % de avance'} style={{ '--avance': avance + '%' }}>
        <span aria-hidden="true">{avance}<small>%</small></span>
      </div>
      <dl>
        <div><dt>Créditos aprobados</dt><dd>{aprobados.creditos}<small> / {creditos}</small></dd></div>
        <div><dt>Créditos por aprobar</dt><dd>{enCurso.creditos + pendientes.creditos}</dd></div>
        <div><dt>Materias aprobadas</dt><dd>{aprobados.materias}</dd></div>
        <div><dt>Materias en curso</dt><dd>{enCurso.materias}</dd></div>
        <div><dt>Materias por cursar</dt><dd>{pendientes.materias}</dd></div>
      </dl>
    </div>
    <div className="plan-barra" aria-hidden="true">
      {segmentos.filter(item => item.creditos > 0).map(item => <span key={item.estado} data-color={item.color} style={{ flexGrow:item.creditos }} />)}
    </div>
    <ul className="plan-leyenda" aria-label="Distribución de créditos">
      {segmentos.map(item => <li key={item.estado}><i aria-hidden="true" data-color={item.color} />{item.etiqueta}: {item.creditos} créditos</li>)}
    </ul>
  </section>;
}

export function Plan({ abrir, registro }) {
  const seleccionadas = ofertaRegistro.filter(item => registro.ids.includes(item.id));
  const gruposElegidos = new Map(seleccionadas.map(item => [item.unidad,item.grupo]));
  const [malla, setMalla] = useState(false);
  const [filtro, setFiltro] = useState('por-aprobar');
  const cursando = datos.periodos['2026-2'];
  const definitivasBoletin = new Map(calcularNotas(datos.periodos['2026-1'], false)
    .map(item => [item.nombre, item.acumulado]));
  const plan = [
    ...semestres.map(unidades => unidades.map(([nombre, creditos, definitiva]) => ({ nombre, creditos, estado:'Aprobada', definitiva:definitivasBoletin.get(nombre) ?? definitiva }))),
    cursando.map(materia => ({ ...materia, materia, estado:'En curso' }))
  ];
  const unidades = plan.flat();
  const estados = new Map(unidades.map(item => [item.nombre, item.estado]));
  const coincide = item => filtro === 'todas' || (filtro === 'por-aprobar' && item.estado !== 'Aprobada') || filtro === item.estado;
  const visibles = unidades.filter(coincide);

  return <section className="academico plan-estudios">
    <div className="academico-fila plan-encabezado"><div><p className="muted">Plan de estudios · 2024-TDS</p><h1>{estudiante.programa}</h1></div>
      <div className="controles"><a href="#graduacion">Requisitos para graduarme</a><button aria-pressed={malla} onClick={() => {
        setMalla(!malla);
        if (!malla) setFiltro('todas');
      }}>{malla ? 'Ver por semestre' : 'Ver malla académica'}</button></div></div>
    <AvancePlan unidades={unidades} />
    {seleccionadas.length > 0 && <section className="academico-panel plan-seleccion" aria-labelledby="plan-seleccion">
      <div className="academico-fila"><div><h2 id="plan-seleccion">Materias de mi horario</h2>
        <p>{seleccionadas.length} {seleccionadas.length === 1 ? 'materia' : 'materias'} · {total(seleccionadas,'creditos')} créditos seleccionados</p></div>
        <span className="estado">{registro.confirmado ? 'Registro de prueba confirmado' : 'Borrador de registro'}</span>
      </div>
      <ul>{seleccionadas.map(item => <li key={item.id}>{item.nombre} <small>Grupo {item.grupo} · {item.creditos} cr.</small></li>)}</ul>
      <a href="#registro">Editar mi horario</a>
    </section>}
    <h2>Materias del plan</h2>
    <div className="academico-panel controles ruta-graduacion">
      <label>Mostrar <select value={filtro} onChange={event => setFiltro(event.target.value)}>
        <option value="por-aprobar">Por aprobar para graduarme</option><option value="En curso">En curso</option>
        <option value="Aprobada">Aprobadas</option><option value="todas">Todas las materias</option>
      </select></label>
      <span className="muted" role="status">{visibles.length} de {unidades.length} materias</span>
    </div>
    <p className="muted">Este avance cubre las materias del plan. Los prerrequisitos son datos de demostración.</p>
    <div className={malla ? 'malla' : 'academico-lista'}>{plan.map((grupo, indice) => {
      const filas = grupo.filter(coincide);
      if (!filas.length) return null;
      const aprobadas = grupo.filter(item => item.estado === 'Aprobada');
      const completo = aprobadas.length === grupo.length;
      return <details className="academico-panel semestre" key={filtro + ':' + indice} open={malla || indice === 5 || undefined}>
        <summary><span className="semestre-titulo">{nombresSemestres[indice]} semestre
          <span className="estado" data-plan-estado={completo ? 'aprobado' : 'en-curso'}>{completo ? 'Completo' : 'En curso'}</span></span>
          <span className="semestre-avance"><Progreso valor={aprobadas.length} maximo={grupo.length} etiqueta={'Materias aprobadas del semestre ' + (indice + 1)} />
            <span>{aprobadas.length}/{grupo.length} materias · {total(aprobadas, 'creditos')}/{total(grupo, 'creditos')} créditos</span></span>
        </summary>
        <Tabla titulo={'Unidades del semestre ' + (indice + 1)} columnas={['Unidad de formación','Créditos','Nota definitiva','Estado','Prerrequisitos']}
          filas={filas.map(({nombre, creditos, estado, materia, definitiva}) => ({ id:nombre, celdas:[
            materia ? <button onClick={() => abrir({ tipo:'materia', materia })}>{nombre}</button> : nombre,
            creditos, definitiva == null ? <span className="muted">Por definir</span> : <strong>{numero(definitiva)}</strong>, <><span className="estado" data-plan-estado={estado === 'Aprobada' ? 'aprobado' : 'en-curso'}>{estado}</span>
              {materia && gruposElegidos.has(materia.id) && <small className="plan-grupo-elegido">Seleccionada · Grupo {gruposElegidos.get(materia.id)}</small>}</>, <RequisitosUnidad unidad={nombre} estados={estados} />
          ] }))} />
      </details>;
    })}</div>
    {!visibles.length && <p className="academico-vacio">No hay materias con este estado.</p>}
  </section>;
}

function calcularNotas(materias, activo) {
  return materias.map((item, i) => {
    const primero = Number(item.nota.replace(',', '.'));
    const segundo = Math.max(0, primero - (i % 3 + 1) / 10);
    const final = activo ? null : primero;
    return { ...item, primero, segundo, final, acumulado:(primero * pesosNotas.primero + segundo * pesosNotas.segundo + (final ?? 0) * pesosNotas.tercero) / 100 };
  });
}

export function Notas({ periodo, materias, activo, abrir }) {
  const creditos = total(materias, 'creditos');
  const notas = calcularNotas(materias, activo);
  const ponderado = creditos ? notas.reduce((suma, item) => suma + item.acumulado * item.creditos, 0) / creditos : null;
  const cortes = [
    'Primer corte (' + pesosNotas.primero + ' %)',
    'Segundo corte (' + pesosNotas.segundo + ' %)',
    'Tercer corte (' + pesosNotas.tercero + ' %)'
  ];
  const celdasNota = nota => nota === null ? <span className="muted">Por registrar</span> : numero(nota);

  return <section className="academico boletin">
    <div className="academico-fila boletin-cabecera">
      <div><p className="muted">Historial académico</p><h1>Notas y boletín</h1></div>
      <div className="controles no-imprimir">{periodo}<button onClick={() => window.print()}>Imprimir boletín / PDF</button></div>
    </div>

    <section className="academico-panel boletin-resumen" aria-labelledby="boletin-estudiante">
      <div><h2 id="boletin-estudiante">Información del estudiante</h2><strong>{estudiante.nombre}</strong>
        <p>{estudiante.programa}</p><p className="muted">{activo ? 'Sexto semestre · Periodo 2026-2' : 'Quinto semestre · Periodo 2026-1'}</p>
        <span className="estado">{activo ? 'Matriculada' : 'Periodo cerrado'}</span>
      </div>
      <dl><div className="boletin-promedio">
        <dt>{activo ? 'Promedio ponderado parcial' : 'Promedio ponderado definitivo'}</dt>
        <dd>{ponderado === null ? '—' : numero(ponderado)} <small>/ 5,0</small></dd>
      </div><div><dt>Créditos</dt><dd>{creditos}</dd></div>
        <div><dt>Materias</dt><dd>{notas.length}</dd></div></dl>
    </section>

    {activo && <p className="academico-aviso">Periodo en curso. El acumulado suma los cortes registrados. La definitiva se calcula cuando están los tres cortes.</p>}
    <h2 className="boletin-seccion">Unidades de formación</h2>
    <Tabla titulo="Calificaciones del periodo" columnas={[
      'Unidad de formación','Créd.',...cortes,...(activo ? ['Acumulado'] : []),'Nota definitiva','Estado'
    ]} filas={notas.map(item => ({ id:item.id, celdas:[
      <button className="boletin-materia" onClick={() => abrir({ tipo:'materia', materia:item })}>{item.nombre}</button>,
      item.creditos, celdasNota(item.primero), celdasNota(item.segundo), celdasNota(item.final),
      ...(activo ? [<span className="boletin-acumulado">{numero(item.acumulado)}</span>] : []),
      item.final === null ? <span className="boletin-definitiva pendiente">Por definir</span>
        : <strong className={'boletin-definitiva' + (item.acumulado < 3 ? ' nota-baja' : '')} aria-label={'Nota definitiva: ' + numero(item.acumulado)}>{numero(item.acumulado)}</strong>,
      <span className="estado">{item.final === null ? 'En curso' : item.acumulado >= 3 ? 'Aprobada' : 'No aprobada'}</span>
    ] }))} />
    <p className="muted">Ponderación: primer corte {pesosNotas.primero} %, segundo corte {pesosNotas.segundo} % y tercer corte {pesosNotas.tercero} %.</p>
    {activo && notas.length > 0 && <SimuladorNota notas={notas} />}
  </section>;
}

export function CursosGrado({ inscritos, actualizar }) {
  const [sede, setSede] = useState('Mocoa');
  const [tipo, setTipo] = useState('');
  const visibles = ofertaGrado.filter(item => item.sede === sede && (!tipo || item.tipo === tipo));
  return <section className="academico"><h1>Cursos requisito para grado</h1>
    <p>Consulta la oferta de idiomas y deporte formativo. La inscripción de práctica guarda tu selección en este navegador.</p>
    <div className="academico-panel controles"><label>Sede <select value={sede} onChange={event => setSede(event.target.value)}><option>Mocoa</option><option>Sibundoy</option></select></label>
      <label>Curso <select value={tipo} onChange={event => setTipo(event.target.value)}><option value="">Todos</option><option>Deporte formativo</option><option>Inglés</option><option>Francés</option></select></label></div>
    <h2>Cursos ofertados</h2>
    {visibles.length ? <Tabla titulo="Oferta de cursos requisito" columnas={['Curso y horario','Docente','Cupos ocupados','Inscripción']}
      filas={visibles.map(item => {
        const inscrito = inscritos.includes(item.id);
        return { id:item.id, celdas:[
          <><strong>{item.nombre}</strong><small>{item.tipo} · {item.horario}</small></>, item.docente,
          `${item.usados + Number(inscrito)} / ${item.total}`,
          inscrito ? <button onClick={() => actualizar(item.id)}>Cancelar inscripción</button>
            : <button disabled={item.cerrado || item.usados >= item.total} onClick={() => actualizar(item.id)}>
              {item.cerrado ? 'Cerrada' : item.usados >= item.total ? 'Sin cupos' : 'Inscribirme'}</button>
        ] };
      })} /> : <p className="academico-vacio">No hay cursos para esta sede y categoría.</p>}
  </section>;
}

export function Tramites({ propuesta, registros, crear, abrir }) {
  const [convocatoria, setConvocatoria] = useState(convocatorias[0].id);
  const [formulario, setFormulario] = useState(false);
  const vigente = convocatorias.find(item => item.id === convocatoria).activa;
  const visibles = propuesta ? registros.filter(item => item.convocatoria === convocatoria) : registros;
  return <section className="academico"><div className="academico-fila"><div><h1>{propuesta ? 'Propuestas de grado' : 'Solicitudes'}</h1>
    <p>{propuesta ? 'Consulta el estado de tus propuestas por convocatoria.' : 'Radica una solicitud de práctica y consulta su estado.'}</p></div>
    <button className="primario" disabled={propuesta && !vigente} onClick={() => setFormulario(!formulario)}>
      {formulario ? 'Cerrar formulario' : propuesta ? 'Nueva propuesta' : 'Nueva solicitud'}</button></div>
    {propuesta && <label className="academico-campo">Convocatoria de grado
      <select value={convocatoria} onChange={event => { setFormulario(false); setConvocatoria(event.target.value); }}>
        {convocatorias.map(item => <option value={item.id} key={item.id}>{item.titulo}</option>)}
      </select></label>}
    {formulario && <form className="academico-panel academico-formulario" onSubmit={event => {
      event.preventDefault();
      const campos = new FormData(event.currentTarget);
      const asunto = campos.get('asunto').trim();
      const descripcion = campos.get('descripcion').trim();
      if (!asunto || !descripcion) return;
      crear({ modalidad:campos.get('modalidad'), asunto, descripcion, convocatoria: propuesta ? convocatoria : null });
      setFormulario(false);
    }}>
      <label className="academico-campo">{propuesta ? 'Modalidad' : 'Tipo de solicitud'}
        <select name="modalidad">{(propuesta ? ['Proyecto aplicado','Investigación','Práctica profesional'] : ['Certificado','Actualización de datos','Otro trámite']).map(item => <option key={item}>{item}</option>)}</select>
      </label>
      <label className="academico-campo">{propuesta ? 'Título' : 'Asunto'} <input required maxLength={120} name="asunto" /></label>
      <label className="academico-campo">Descripción <textarea required maxLength={600} rows={3} name="descripcion" /></label>
      <button className="primario" type="submit">{propuesta ? 'Registrar propuesta' : 'Radicar solicitud'}</button>
    </form>}
    <h2>{propuesta ? 'Mis propuestas' : 'Mis solicitudes'}</h2>
    {visibles.length ? propuesta ? <Tabla titulo="Propuestas inscritas" columnas={['Radicado','Asunto','Estado','Acción']}
      filas={visibles.map(item => ({ id:item.id, celdas:[item.id,item.asunto,item.estado,
        <button onClick={() => abrir({ tipo:'tramite', nombre:item.asunto, tramite:item })}>Ver detalle</button>] }))} />
      : <TarjetasSolicitudes registros={visibles} abrir={abrir} />
      : <p className="academico-vacio">{propuesta ? 'No tienes propuestas inscritas en esta convocatoria.' : 'Aún no has radicado solicitudes.'}</p>}
  </section>;
}

export function Horas({ abrir }) {
  const completadas = total(horasSociales.filter(item => item.estado === 'Finalizada'), 'horas');
  return <section className="academico"><h1>Horas sociales</h1><p>{estudiante.programa} · Ciecyt</p>
    <div className="academico-panel"><strong>{completadas} de 60 horas completadas</strong><Progreso valor={completadas} maximo={60} etiqueta="Horas sociales completadas" /></div>
    <h2>Mis participaciones</h2>
    <Tabla titulo="Participaciones de horas sociales" columnas={['Actividad','Supervisor','Horas','Estado','Certificado']}
      filas={horasSociales.map(item => ({ id:item.id, celdas:[item.nombre,item.supervisor,item.horas,item.estado,
        <button onClick={() => abrir({ tipo:'documento', nombre:'Constancia de horas sociales', descripcion:`${estudiante.nombre} · ${item.nombre} · ${item.horas} horas de demostración.` })}>Ver constancia</button>] }))} />
  </section>;
}

export function PazSalvo({ abrir }) {
  const [matricula, setMatricula] = useState('2026-2');
  return <section className="academico academico-estrecho"><h1>Generar paz y salvo</h1>
    <p>Selecciona la matrícula para preparar un documento de demostración que puedes guardar como PDF.</p>
    <form className="academico-panel academico-formulario" onSubmit={event => {
      event.preventDefault();
      abrir({ tipo:'documento', nombre:'Paz y salvo académico', descripcion:`${estudiante.nombre} · ${estudiante.programa} · Matrícula ${matricula}. Dependencias de ejemplo: Biblioteca y Registro académico.` });
    }}>
      <label className="academico-campo">Programa académico <select><option>{estudiante.programa} · Mocoa</option></select></label>
      <label className="academico-campo">Matrícula semestre <select value={matricula} onChange={event => setMatricula(event.target.value)}>
        <option value="2026-2">2026-2 · Sexto semestre</option><option value="2026-1">2026-1 · Quinto semestre</option></select></label>
      <button className="primario">Generar paz y salvo</button>
    </form>
  </section>;
}
