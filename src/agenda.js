import { actividadesBienestar, datos } from './datos';

const zona = 'America/Bogota';
const reloj = new Intl.DateTimeFormat('en-CA', {
  timeZone:zona, year:'numeric', month:'2-digit', day:'2-digit',
  hour:'2-digit', minute:'2-digit', hourCycle:'h23'
});
const fechaLarga = new Intl.DateTimeFormat('es-CO', { weekday:'long', day:'numeric', month:'long', timeZone:zona });

const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const duracionActividad = 60;
export const formatoFecha = fecha => fechaLarga.format(new Date(fecha + 'T12:00:00-05:00'));

function minutos(hora) {
  const [horas, mins] = hora.trim().split(':').map(Number);
  return horas * 60 + mins;
}

function rangoClase(hora) {
  return hora.split(/[–-]/).map(minutos);
}

function horaActividad(actividad) {
  const [hora, minuto] = actividad.hora.match(/\d+/g).map(Number);
  return (hora % 12 + (actividad.hora.includes('p.') ? 12 : 0)) * 60 + minuto;
}

function fechaHora(actividad) {
  const desde = horaActividad(actividad);
  const hora = String(Math.floor(desde / 60)).padStart(2, '0');
  const minuto = String(desde % 60).padStart(2, '0');
  return new Date(`${actividad.fecha}T${hora}:${minuto}:00-05:00`);
}

export function crucesConHorario(actividad, materias = datos.periodos['2026-2']) {
  const dia = new Date(actividad.fecha + 'T12:00:00-05:00').getUTCDay() - 1;
  const inicio = horaActividad(actividad);
  return materias.filter(materia => {
    if (materia.dia !== dia) return false;
    const [desde, hasta] = rangoClase(materia.hora);
    return desde < inicio + duracionActividad && hasta > inicio;
  });
}

export function crucesCursoGrado(curso, materias = datos.periodos['2026-2']) {
  const [diaTexto, horaTexto] = (curso.horario || '').split('·').map(parte => parte.trim());
  const dia = diasSemana.indexOf(diaTexto);
  if (dia < 0 || !horaTexto) return [];
  const inicio = minutos(horaTexto);
  return materias.filter(materia => {
    if (materia.dia !== dia) return false;
    const [desde, hasta] = rangoClase(materia.hora);
    return desde < inicio + duracionActividad && hasta > inicio;
  });
}

export function proximaActividad(inscripciones, ahora = new Date()) {
  return actividadesBienestar
    .filter(item => inscripciones.includes(item.id) && !item.cumplida && fechaHora(item) >= ahora)
    .sort((a,b) => fechaHora(a) - fechaHora(b))[0];
}

export function proximaClase(materias, ahora = new Date()) {
  const partes = Object.fromEntries(reloj.formatToParts(ahora).map(({type,value}) => [type,value]));
  const hoy = new Date(`${partes.year}-${partes.month}-${partes.day}T12:00:00-05:00`).getUTCDay();
  const minutoActual = Number(partes.hour) * 60 + Number(partes.minute);
  return materias.map(materia => {
    const inicio = minutos(materia.hora.split('–')[0]);
    let dias = (materia.dia + 1 - hoy + 7) % 7;
    if (dias === 0 && inicio < minutoActual) dias = 7;
    return { materia, dias, inicio };
  }).sort((a,b) => a.dias - b.dias || a.inicio - b.inicio)[0];
}

export function descargarCalendario(actividad, ahora = new Date()) {
  const inicio = fechaHora(actividad);
  const fin = new Date(inicio.getTime() + duracionActividad * 60000);
  const marca = fecha => fecha.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const escapar = texto => texto.replace(/[\\;,]/g, valor => '\\' + valor).replace(/\r?\n/g, '\\n');
  const texto = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SIGEDIN Demo//Bienestar//ES',
    'BEGIN:VEVENT', 'UID:bienestar-' + actividad.id + '@sigedin-demo.local', 'DTSTAMP:' + marca(ahora),
    'DTSTART:' + marca(inicio), 'DTEND:' + marca(fin), 'SUMMARY:' + escapar(actividad.nombre),
    'LOCATION:' + escapar(actividad.lugar + ' · Mocoa'), 'DESCRIPTION:Actividad de demostración',
    'END:VEVENT','END:VCALENDAR',''].join('\r\n');
  const url = URL.createObjectURL(new Blob([texto], { type:'text/calendar;charset=utf-8' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = actividad.id + '.ics';
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
