import React, { useEffect, useRef, useState } from 'react';
import { datos } from './datos';
import logo from './assets/uniputumayo.png';
import './perfil.css';

const estudiante = datos.estudiante;
const iniciales = estudiante.nombre.split(' ').slice(0, 2).map(palabra => palabra[0]).join('');
export const titulosPerfil = { 'mis-datos':'Mis datos', 'foto-perfil':'Foto de perfil', 'foto-carnet':'Foto del carnet', carnet:'Carnet', calendario:'Calendario académico', evaluacion:'Evaluación institucional' };

function Avatar({ foto, carnet = false }) {
  return <span className={carnet ? 'avatar foto-carnet' : 'avatar'}>{foto ? <img src={foto} alt="" /> : iniciales}</span>;
}

export function MenuPerfil({ foto, reiniciar, salir }) {
  const control = useRef(null);
  useEffect(() => {
    const cerrarFuera = event => {
      if (!control.current.contains(event.target)) control.current.open = false;
    };
    document.addEventListener('pointerdown', cerrarFuera);
    return () => document.removeEventListener('pointerdown', cerrarFuera);
  }, []);
  const cerrar = () => { control.current.open = false; };
  return <details ref={control} className="menu-perfil" onKeyDown={event => {
    if (event.key === 'Escape' && control.current.open) {
      event.stopPropagation();
      cerrar();
      control.current.querySelector('summary').focus();
    }
  }}>
    <summary aria-label="Menú del perfil"><Avatar foto={foto} /><span className="identidad">{estudiante.nombre}<small>{estudiante.codigo}</small></span><span aria-hidden="true">⌄</span></summary>
    <nav aria-label="Opciones del perfil">
      <a href="#mis-datos" onClick={cerrar}><span aria-hidden="true">♙</span> Mis datos</a>
      <a href="#carnet" onClick={cerrar}><span aria-hidden="true">▤</span> Carnet</a>
      <a href="#calendario" onClick={cerrar}><span aria-hidden="true">▦</span> Calendario académico</a>
      <button type="button" disabled><span aria-hidden="true">▣</span> Biblioteca <small>Pronto</small></button>
      <a href="https://virtual.itp.edu.co/" target="_blank" rel="noopener noreferrer" onClick={cerrar}><span aria-hidden="true">◎</span> Moodle <small>Nueva pestaña</small></a>
      <a href="#evaluacion" onClick={cerrar}><span aria-hidden="true">☆</span> Evaluación institucional</a>
      <div className="separador-perfil">
        <button type="button" onClick={() => { cerrar(); reiniciar(); }}><span aria-hidden="true">↻</span><span>Actualizar la aplicación<small>Restablece los datos locales del demo</small></span></button>
        <button type="button" onClick={() => { cerrar(); salir(); }}><span aria-hidden="true">⇥</span> Salir</button>
      </div>
    </nav>
  </details>;
}

async function validarFotoCarnet(imagen, lienzo) {
  const errores = [];
  if (imagen.width < 200 || imagen.height < 240) {
    errores.push('La imagen es demasiado pequeña (mínimo 200 × 240 px).');
  }
  const proporcion = imagen.width / imagen.height;
  if (proporcion < 0.45 || proporcion > 2.2) {
    errores.push('La proporción de la imagen no corresponde a una foto tipo documento.');
  }

  const contexto = lienzo.getContext('2d', { willReadFrequently: true });
  const { width: ancho, height: alto, data } = contexto.getImageData(0, 0, lienzo.width, lienzo.height);

  let fondoTotal = 0;
  let fondoClaro = 0;
  let fondoLum = 0;
  let fondoSat = 0;
  let centroTotal = 0;
  let centroLumSuma = 0;
  let centroLumCuad = 0;
  let piel = 0;
  let ojosTotal = 0;
  let ojosOscuros = 0;

  for (let y = 0; y < alto; y++) {
    const ny = y / alto;
    for (let x = 0; x < ancho; x++) {
      const nx = x / ancho;
      const idx = (y * ancho + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;

      const enFondo = (ny < 0.12 && (nx < 0.22 || nx > 0.78)) || (ny < 0.55 && (nx < 0.12 || nx > 0.88));
      if (enFondo) {
        fondoTotal++;
        fondoLum += lum;
        fondoSat += sat;
        if (lum >= 135) fondoClaro++;
      }

      if (nx >= 0.24 && nx <= 0.76 && ny >= 0.14 && ny <= 0.62) {
        centroTotal++;
        centroLumSuma += lum;
        centroLumCuad += lum * lum;
        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
        if (lum >= 40 && cb >= 75 && cb <= 132 && cr >= 130 && cr <= 178) {
          piel++;
        }
      }

      if (nx >= 0.32 && nx <= 0.68 && ny >= 0.26 && ny <= 0.4) {
        ojosTotal++;
        if (lum < 36) ojosOscuros++;
      }
    }
  }

  const lumPromFondo = fondoTotal ? fondoLum / fondoTotal : 0;
  const satPromFondo = fondoTotal ? fondoSat / fondoTotal : 0;
  const pctFondoClaro = fondoTotal ? fondoClaro / fondoTotal : 0;
  if (lumPromFondo < 145 || pctFondoClaro < 0.55 || satPromFondo > 65) {
    errores.push('El fondo debe ser claro y uniforme (evita fondos oscuros, paisajes o colores intensos).');
  }

  const mediaCentro = centroTotal ? centroLumSuma / centroTotal : 0;
  const varianzaCentro = centroTotal ? Math.max(0, centroLumCuad / centroTotal - mediaCentro * mediaCentro) : 0;
  const desvCentro = Math.sqrt(varianzaCentro);
  const pctPiel = centroTotal ? piel / centroTotal : 0;

  let detectorUsado = false;
  if ('FaceDetector' in window) {
    try {
      const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
      const caras = await detector.detect(imagen);
      detectorUsado = true;
      if (caras.length === 0) {
        errores.push('No se detectó un rostro de frente en la imagen.');
      } else if (caras.length > 1) {
        errores.push('En la foto del carnet debe aparecer una sola persona.');
      } else {
        const { x, width } = caras[0].boundingBox;
        const centroCara = (x + width / 2) / imagen.width;
        if (width / imagen.width < 0.16) {
          errores.push('El rostro está demasiado lejos; usa un retrato de frente más cercano.');
        } else if (centroCara < 0.28 || centroCara > 0.72) {
          errores.push('Centra tu rostro en la fotografía.');
        }
      }
    } catch {
      detectorUsado = false;
    }
  }

  if (!detectorUsado && (pctPiel < 0.1 || desvCentro < 14)) {
    errores.push('No se reconoce un rostro centrado de frente (evita paisajes, capturas, objetos o imágenes planas).');
  }

  if (ojosTotal && ojosOscuros / ojosTotal > 0.65) {
    errores.push('La zona de los ojos se ve muy oscura; evita gafas oscuras o sombras fuertes.');
  }

  return { valida: errores.length === 0, errores };
}

async function prepararFoto(archivo, carnet) {
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = new Image();
    imagen.src = url;
    await imagen.decode();
    const lienzo = document.createElement('canvas');
    lienzo.width = 300;
    lienzo.height = carnet ? 400 : 300;
    const contexto = lienzo.getContext('2d');
    const escala = Math.max(lienzo.width / imagen.width, lienzo.height / imagen.height);
    const ancho = imagen.width * escala;
    const alto = imagen.height * escala;
    contexto.fillStyle = '#fff';
    contexto.fillRect(0, 0, lienzo.width, lienzo.height);
    contexto.drawImage(imagen, (lienzo.width - ancho) / 2, (lienzo.height - alto) / 2, ancho, alto);
    const validacion = carnet ? await validarFotoCarnet(imagen, lienzo) : { valida: true, errores: [] };
    return { dataUrl: lienzo.toDataURL('image/jpeg', .82), validacion };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function EditorFoto({ carnet = false, foto, guardar, avisar }) {
  const [vistaPrevia, setVistaPrevia] = useState(null);
  const [validacion, setValidacion] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const nombre = carnet ? 'Foto del carnet' : 'Foto de perfil';
  const identificador = carnet ? 'foto-carnet' : 'foto-perfil';
  async function subir(event) {
    const [archivo] = event.target.files;
    event.target.value = '';
    if (!archivo) return;
    if (!['image/jpeg','image/png','image/webp'].includes(archivo.type) || archivo.size > 5 * 1024 * 1024) {
      avisar('Elige una imagen JPG, PNG o WebP de hasta 5 MB.');
      return;
    }
    setProcesando(true);
    try {
      const resultado = await prepararFoto(archivo, carnet);
      setVistaPrevia(resultado.dataUrl);
      setValidacion(resultado.validacion);
      if (carnet && !resultado.validacion.valida) {
        avisar('La foto no es apta para el carnet. Revisa las observaciones.');
      }
    } catch {
      avisar('No se pudo leer la imagen. Prueba con otro archivo.');
    } finally {
      setProcesando(false);
    }
  }
  const rechazada = Boolean(carnet && vistaPrevia && validacion && !validacion.valida);
  const aprobada = Boolean(carnet && vistaPrevia && validacion?.valida);
  return <article className="academico-panel perfil-fila editor-foto" aria-labelledby={identificador}>
    <div className="editor-foto-muestra"><Avatar foto={vistaPrevia ?? foto} carnet={carnet} />
      {vistaPrevia && <small>{rechazada ? 'No apta' : 'Vista previa'}</small>}
    </div>
    <div className="editor-foto-cuerpo"><h2 id={identificador} tabIndex={-1}>{nombre}</h2>
      <p className="muted">{carnet
        ? 'Una foto de frente, con fondo claro y sin gafas oscuras. JPG, PNG o WebP de hasta 5 MB. La ajustamos automáticamente al tamaño del carnet.'
        : 'Se muestra en tu perfil y en el menú superior. JPG, PNG o WebP hasta 5 MB.'}</p>
      {rechazada && <div className="foto-validacion error" role="alert">
        <strong>Foto no apta para el carnet:</strong>
        <ul>{validacion.errores.map(item => <li key={item}>{item}</li>)}</ul>
      </div>}
      {aprobada && <p className="foto-validacion ok" role="status">Foto validada: cumple con tamaño, fondo claro y encuadre de retrato.</p>}
      <div className="editor-foto-acciones">
        <label className="subir-foto">{procesando ? 'Validando foto…' : foto || vistaPrevia ? 'Cambiar foto' : 'Subir foto'}
          <input type="file" aria-label={'Elegir ' + nombre.toLocaleLowerCase('es')} accept="image/jpeg,image/png,image/webp" disabled={procesando} onChange={subir} />
        </label>
        {vistaPrevia ? <>
          {!rechazada && <button type="button" className="primario" disabled={procesando} onClick={() => {
            guardar(vistaPrevia);
            setVistaPrevia(null);
            setValidacion(null);
          }}>Guardar foto</button>}
          <button type="button" disabled={procesando} onClick={() => { setVistaPrevia(null); setValidacion(null); }}>Descartar vista previa</button>
        </> : foto && <button type="button" disabled={procesando} onClick={() => guardar(null)}>Quitar foto</button>}
      </div>
    </div>
  </article>;
}

export function DatosEstudiante({ estado, actualizar, avisar, destino }) {
  useEffect(() => {
    if (destino) document.getElementById(destino)?.focus();
  }, [destino]);
  function guardarFoto(campo, foto, nombre) {
    actualizar({ [campo]:foto, fechaPerfil:new Date().toISOString() });
    avisar(foto ? nombre + ' guardada en este navegador.' : nombre + ' retirada.');
  }
  const fecha = estado.fechaPerfil ? new Date(estado.fechaPerfil).toLocaleDateString('es-CO', { timeZone:'America/Bogota' }) : '4 de diciembre de 2026';
  return <section className="academico vista-perfil" aria-label="Mis datos">
    <div className="academico-panel perfil-fila"><Avatar foto={estado.fotoPerfil} /><div><h1>{estudiante.nombre}</h1><p className="muted">Datos actualizados el {fecha}</p></div></div>
    <EditorFoto foto={estado.fotoPerfil} guardar={foto => guardarFoto('fotoPerfil', foto, 'Foto de perfil')} avisar={avisar} />
    <EditorFoto carnet foto={estado.fotoCarnet} guardar={foto => guardarFoto('fotoCarnet', foto, 'Foto del carnet')} avisar={avisar} />
    <article className="academico-panel"><h2>Cuenta de Google</h2><p>Vinculación de la cuenta institucional en modo de demostración.</p>
      <button onClick={() => {
        actualizar({ googleDemo:!estado.googleDemo });
        avisar(estado.googleDemo ? 'Vinculación simulada retirada.' : 'Vinculación de demostración activada.');
      }}>{estado.googleDemo ? 'Desvincular cuenta de demostración' : 'Simular vinculación con Google'}</button>
    </article>
    <h2 className="perfil-seccion">Resumen de mis datos</h2>
    <article className="academico-panel"><h2>Información básica</h2><dl className="perfil-datos">
      <dt>Identificación</dt><dd>{estudiante.codigo}</dd><dt>Programa</dt><dd>{estudiante.programa}</dd>
      <dt>Semestre</dt><dd>{estudiante.semestre}</dd><dt>Sede</dt><dd>Mocoa</dd>
    </dl></article>
  </section>;
}

function matrizQR(texto) {
  const n = 21;
  const celdas = Array.from({ length: n }, () => Array(n).fill(false));
  const reservado = (r, c) => (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
  const patron = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const borde = r === 0 || r === 6 || c === 0 || c === 6;
        const centro = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        celdas[r0 + r][c0 + c] = borde || centro;
      }
    }
  };
  patron(0, 0);
  patron(0, n - 7);
  patron(n - 7, 0);
  let semilla = [...texto].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, 7);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (reservado(r, c)) continue;
      if (r === 6 || c === 6) { celdas[r][c] = (r + c) % 2 === 0; continue; }
      semilla = (semilla * 1664525 + 1013904223) >>> 0;
      celdas[r][c] = (semilla >>> 24) % 2 === 0;
    }
  }
  return celdas;
}

function CodigoQR({ texto, etiqueta }) {
  const matriz = matrizQR(texto);
  return <svg className="carnet-qr" viewBox="0 0 21 21" role="img" aria-label={etiqueta}>
    <rect width="21" height="21" fill="#ffffff" />
    {matriz.map((fila, r) => fila.map((activo, c) =>
      activo ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#162b42" /> : null))}
  </svg>;
}

export function Carnet({ foto }) {
  const [qrAmpliado, setQrAmpliado] = useState(false);
  const dialogoQr = useRef(null);
  const codigoQr = `${estudiante.codigo}|2026-2|UNIPUTUMAYO`;

  useEffect(() => {
    const dialogo = dialogoQr.current;
    if (!dialogo) return;
    if (qrAmpliado && !dialogo.open) dialogo.showModal();
    if (!qrAmpliado && dialogo.open) dialogo.close();
  }, [qrAmpliado]);

  return <section className="academico vista-carnet" aria-labelledby="titulo-carnet">
    <div className="carnet-encabezado no-imprimir">
      <h1 id="titulo-carnet">Mi carnet</h1>
      <p className="muted">Descárgalo en PDF para imprimirlo, o muestra el código QR desde tu celular.</p>
    </div>

    <div className="carnet-tarjetas">
      <article className="carnet-cara carnet-frente" aria-label="Frente del carnet estudiantil">
        <svg className="carnet-sol" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="44" cy="24" r="68" fill="#f7a521" />
          <g fill="none" stroke="#ffffff" strokeWidth="3.5" opacity="0.92">
            <circle cx="52" cy="18" r="24" />
            <circle cx="52" cy="18" r="39" strokeDasharray="11 6" strokeWidth="14" />
          </g>
        </svg>

        <div className="carnet-marco-foto">
          {foto ? <img src={foto} alt={'Foto de carnet de ' + estudiante.nombre} />
            : <svg className="carnet-silueta" viewBox="0 0 100 125" aria-hidden="true">
              <rect width="100" height="125" rx="14" fill="#9ea1a6" />
              <circle cx="50" cy="40" r="18" fill="#ffffff" />
              <path d="M22 108c0-20 12-34 28-34s28 14 28 34v8H22Z" fill="#ffffff" />
            </svg>}
        </div>

        <div className="carnet-identidad">
          <h2>{estudiante.nombre.toUpperCase()}</h2>
          <strong>{estudiante.codigo}</strong>
          <p>{estudiante.programa.toUpperCase()}</p>
        </div>

        <div className="carnet-logo-frente">
          <img className="carnet-logo-oscuro" src={logo} alt="UniPutumayo · Institución Universitaria del Putumayo" />
        </div>
        <div className="carnet-borde-inferior" aria-hidden="true" />
      </article>

      <article className="carnet-cara carnet-reverso" aria-label="Reverso del carnet estudiantil">
        <div className="carnet-reverso-cabecera">
          <img className="carnet-logo-oscuro" src={logo} alt="UniPutumayo" />
          <div className="carnet-educacion" aria-hidden="true">
            <span>Educación</span>
            <i />
          </div>
        </div>

        <div className="carnet-legal">
          <p>Este carnet es personal e intransferible y todas las acciones realizadas con el carné se entienden como efectuadas por su titular, es deber del titular portarlo y presentarlo.</p>
          <p>En caso de hurto o pérdida informar de manera inmediata</p>
        </div>

        <div className="carnet-firma-bloque">
          <button type="button" className="carnet-qr-boton" onClick={() => setQrAmpliado(true)}
            aria-label="Ampliar código QR del carnet" title="Toca para ampliar el código QR">
            <CodigoQR texto={codigoQr} etiqueta={`Código QR de ${estudiante.nombre}`} />
          </button>
          <div className="carnet-rectoria">
            <svg className="carnet-firma" viewBox="0 0 140 36" aria-hidden="true">
              <path d="M12 28c6-16 14-24 18-10 2 7-9 13-15 8 7-6 21-10 26-2 3 5-5 10-7 4 4-8 14-12 20-3 4 6 12-10 18-14-3 9-2 15 4 12 7-4 14-11 20-7 4 3 3 9 11 7 5-1 10-5 17-3"
                fill="none" stroke="#162b42" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <strong>Rectoría · Demostración</strong>
            <small>Rector(a)</small>
            <small>Vence: 11 de Diciembre de 2026</small>
          </div>
        </div>

        <div className="carnet-reverso-pie">
          <p>Sede Mocoa · Subsede Sibundoy</p>
          <p>Ampliación Valle del Guamuez · Puerto Asís</p>
          <small>http://www.itp.edu.co · atencionalusuario@itp.edu.co</small>
        </div>
      </article>
    </div>

    <div className="carnet-acciones no-imprimir">
      <button type="button" className="primario carnet-descargar" onClick={() => window.print()}>
        Descargar PDF para imprimir
      </button>
      <a className="carnet-cambiar-foto" href="#foto-carnet">{foto ? 'Cambiar foto del carnet' : 'Subir foto del carnet'}</a>
    </div>

    <div className="carnet-notas muted no-imprimir">
      <p>Tu carnet lleva un código QR para registrar tu asistencia en eventos. Toca el código para ampliarlo. Es personal: no lo compartas ni lo publiques.</p>
      <p>El PDF trae frente y reverso a tamaño real (54 × 85,6 mm). Imprímelo al 100 % y recorta por el borde. (Documento de demostración · Sin validez oficial)</p>
    </div>

    <dialog ref={dialogoQr} className="carnet-dialogo-qr no-imprimir" onClose={() => setQrAmpliado(false)}
      onClick={event => { if (event.target === dialogoQr.current) setQrAmpliado(false); }}
      aria-labelledby="titulo-qr-ampliado">
      <button type="button" className="cerrar" aria-label="Cerrar código QR" onClick={() => setQrAmpliado(false)}>×</button>
      <h2 id="titulo-qr-ampliado">Código QR estudiantil</h2>
      <p className="muted">{estudiante.nombre} · {estudiante.codigo}</p>
      <div className="carnet-qr-grande">
        <CodigoQR texto={codigoQr} etiqueta={`Código QR ampliado de ${estudiante.nombre}`} />
      </div>
      <p className="muted">Presenta este código para registrar tu asistencia en la simulación.</p>
    </dialog>
  </section>;
}

export function Evaluacion({ enviada, enviar }) {
  return <section className="academico academico-estrecho"><h1>Evaluación institucional</h1>
    {enviada ? <p className="academico-panel">Tu valoración de práctica quedó guardada en este navegador.</p> :
      <form className="academico-panel academico-formulario" onSubmit={event => {
        event.preventDefault();
        enviar(new FormData(event.currentTarget).get('valoracion'));
      }}><label className="academico-campo">¿Cómo valorarías tu experiencia académica?
        <select name="valoracion" required defaultValue=""><option value="" disabled>Selecciona una valoración</option>
          {['Muy buena','Buena','Regular','Por mejorar'].map(item => <option key={item}>{item}</option>)}</select></label>
        <button className="primario">Guardar valoración de prueba</button>
      </form>}
  </section>;
}
