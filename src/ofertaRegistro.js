import { datos } from './datos';
import { prerrequisitos, semestres } from './academico';

export const periodoRegistro = '2026-2';
export const limiteCreditos = 18;
export const diasRegistro = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
export const aprobadasRegistro = new Set(semestres.flat().map(([nombre]) => nombre));

const codigos = { WEB:'TD601', UX:'TD603', ALG:'EC01', PRO:'TD602', TEL:'TD604', ELE:'TD605' };
const sesiones = datos.periodos[periodoRegistro].map(materia => ({
  ...materia, unidad:materia.id, codigo:codigos[materia.id], semestre:6, grupo:'A', sede:'Mocoa',
  tipo:['ALG','ELE'].includes(materia.id) ? 'Electiva' : 'Obligatoria', cupos:materia.id === 'ELE' ? 0 : 6
}));

export const ofertaRegistro = [
  ...semestres.flatMap((grupo, i) => grupo.map(([nombre, creditos], j) => {
    const codigo = 'TD' + (i + 1) + String(j + 1).padStart(2,'0');
    return { id:codigo, unidad:codigo, codigo, nombre, creditos, semestre:i + 1, tipo:nombre.startsWith('Electiva') ? 'Electiva' : 'Obligatoria', aprobada:true };
  })),
  ...sesiones,
  { ...sesiones.find(item => item.id === 'ELE'), id:'ELE-B', grupo:'B', cupos:4, dia:5, hora:'13:00–17:00', salon:'Lab 3' },
  { ...sesiones.find(item => item.id === 'WEB'), id:'WEB-B', grupo:'B', cupos:3, dia:3, hora:'18:30–20:30', salon:'Lab 5' },
  { ...sesiones.find(item => item.id === 'UX'), id:'UX-B', grupo:'B', cupos:5, dia:2, hora:'18:30–20:30', sede:'Sibundoy', salon:'Lab 1' }
];

const convertirMinutos = hora => {
  const [h,m] = hora.split(':').map(Number);
  return h * 60 + m;
};

export function disponibilidad(grupo, seleccion) {
  if (grupo.aprobada) return 'Materia aprobada';
  if (seleccion.some(item => item.id === grupo.id)) return '';
  if (grupo.cupos <= 0) return 'Sin cupos';
  if ((prerrequisitos[grupo.nombre] || []).some(nombre => !aprobadasRegistro.has(nombre))) return 'Prerrequisitos pendientes';
  if (seleccion.some(item => item.unidad === grupo.unidad)) return 'Ya elegiste otro grupo';
  const [inicio,fin] = grupo.hora.split('–').map(convertirMinutos);
  const cruce = seleccion.find(item => {
    if (item.dia !== grupo.dia) return false;
    const [desde,hasta] = item.hora.split('–').map(convertirMinutos);
    return inicio < hasta && fin > desde;
  });
  if (cruce) return 'Cruce con ' + cruce.nombre;
  if (seleccion.reduce((total,item) => total + item.creditos,0) + grupo.creditos > limiteCreditos) return 'Supera el límite de créditos';
  return '';
}
