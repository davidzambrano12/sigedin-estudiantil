import React, { useEffect, useRef, useState } from 'react';
import { datos } from './datos';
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
    return lienzo.toDataURL('image/jpeg', .82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function EditorFoto({ carnet = false, foto, guardar, avisar }) {
  const [vistaPrevia, setVistaPrevia] = useState(null);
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
      setVistaPrevia(await prepararFoto(archivo, carnet));
    } catch {
      avisar('No se pudo leer la imagen. Prueba con otro archivo.');
    } finally {
      setProcesando(false);
    }
  }
  return <article className="academico-panel perfil-fila editor-foto" aria-labelledby={identificador}>
    <div className="editor-foto-muestra"><Avatar foto={vistaPrevia ?? foto} carnet={carnet} />
      {vistaPrevia && <small>Vista previa</small>}
    </div>
    <div><h2 id={identificador} tabIndex={-1}>{nombre}</h2>
      <p className="muted">{carnet ? 'Se muestra en el carnet estudiantil.' : 'Se muestra en tu perfil y en el menú superior.'} JPG, PNG o WebP hasta 5 MB.</p>
      <div className="editor-foto-acciones">
        <label className="subir-foto">{procesando ? 'Preparando foto…' : foto || vistaPrevia ? 'Cambiar foto' : 'Subir foto'}
          <input type="file" aria-label={'Elegir ' + nombre.toLocaleLowerCase('es')} accept="image/jpeg,image/png,image/webp" disabled={procesando} onChange={subir} />
        </label>
        {vistaPrevia ? <>
          <button type="button" className="primario" disabled={procesando} onClick={() => { guardar(vistaPrevia); setVistaPrevia(null); }}>Guardar foto</button>
          <button type="button" disabled={procesando} onClick={() => setVistaPrevia(null)}>Descartar vista previa</button>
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

export function Carnet({ foto }) {
  return <section className="academico academico-estrecho"><h1>Carnet estudiantil</h1>
    <article className="academico-panel perfil-fila"><Avatar foto={foto} carnet /><div><h2>{estudiante.nombre}</h2>
      <p>{estudiante.programa}</p><p>{estudiante.codigo} · Sede Mocoa</p><strong>Demostración · Sin validez oficial</strong></div></article>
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
