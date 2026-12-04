import React, { useState } from 'react';

export const pesosNotas = { primero:30, segundo:30, tercero:40 };
const numero = valor => Number(valor.toFixed(2)).toLocaleString('es-CO');

export default function SimuladorNota({ notas }) {
  const [seleccion, setSeleccion] = useState(notas[0].id);
  const [examen, setExamen] = useState('');
  const materia = notas.find(item => item.id === seleccion) || notas[0];
  const acumulado = (materia.primero * pesosNotas.primero + materia.segundo * pesosNotas.segundo) / 100;
  const pesoFinal = pesosNotas.tercero / 100;
  const requiere = Math.max(0, Math.ceil(((3 - acumulado) / pesoFinal) * 100 - 1e-9) / 100);
  const entrada = examen.trim().replace(',', '.');
  const valor = /^\d(?:\.\d{1,2})?$/.test(entrada) ? Number(entrada) : NaN;
  const valido = Number.isFinite(valor) && valor >= 0 && valor <= 5;
  const estimado = acumulado + (valido ? valor * pesoFinal : 0);
  return <section className="academico-panel simulador-nota no-imprimir" aria-labelledby="simulador-nota">
    <h2 id="simulador-nota">Simulador de nota final</h2>
    <p>Simula la nota del tercer corte. Los dos primeros valen {pesosNotas.primero} % y {pesosNotas.segundo} %, y el tercero vale {pesosNotas.tercero} %.</p>
    <div className="controles">
      <label className="academico-campo">Asignatura<select value={materia.id} onChange={event => setSeleccion(event.target.value)}>
        {notas.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}
      </select></label>
      <label className="academico-campo">Nota del tercer corte (0 a 5)
        <input inputMode="decimal" placeholder="Ej. 3,5" value={examen}
          aria-invalid={Boolean(entrada && !valido)} aria-describedby="simulacion-resultado"
          onChange={event => setExamen(event.target.value)} />
      </label>
    </div>
    <p>Primer y segundo corte: <strong>{numero(materia.primero)}</strong> y <strong>{numero(materia.segundo)}</strong>.</p>
    <div id="simulacion-resultado" role="status">
      <p>{requiere > 5 ? 'Con estos parciales, la definitiva no llega a 3,0 ni con un 5,0 en el tercer corte.'
        : requiere === 0 ? 'Con los parciales ya alcanzas 3,0.' : <>Para llegar a 3,0, necesitas <strong>{numero(requiere)}</strong> en el tercer corte.</>}</p>
      {entrada && (valido ? <p>Definitiva estimada: <strong>{numero(estimado)} / 5</strong>{estimado < 3 - 1e-9 ? ' · Por debajo de 3,0' : ' · Alcanza 3,0'}</p>
        : <p>Escribe un número entre 0 y 5, con hasta dos decimales.</p>)}
    </div>
  </section>;
}
