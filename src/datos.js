export const datos = {
  estudiante: { nombre: 'Valentina Rojas', programa: 'Tecnología en Desarrollo de Software', semestre: 6, codigo: 'DEMO-24018' },
  periodos: {
    '2026-2': [
      { id:'WEB', nombre:'Programación Frontend', docente:'Laura Andrade', salon:'Lab 2', dia:4, hora:'18:30–20:30', creditos:2, nota:'4,6', color:'#258b68' },
      { id:'UX', nombre:'Metodología de desarrollo de software', docente:'Mateo Torres', salon:'Aula 204', dia:1, hora:'18:30–20:30', creditos:2, nota:'4,4', color:'#9761c5' },
      { id:'ALG', nombre:'Electiva complementaria I', docente:'Camila Ruiz', salon:'Lab 1', dia:2, hora:'20:45–22:45', creditos:2, nota:'4,2', color:'#ce771a' },
      { id:'PRO', nombre:'Proyecto de software III', docente:'Daniel Mora', salon:'Aula 303', dia:0, hora:'18:30–20:30', creditos:1, nota:'4,8', color:'#3978c5' },
      { id:'TEL', nombre:'Telemática', docente:'Sara Vela', salon:'Lab 4', dia:3, hora:'18:30–20:30', creditos:2, nota:'4,5', color:'#c27348' },
      { id:'ELE', nombre:'Electiva profesional III', docente:'Nicolás Ríos', salon:'Aula 301', dia:5, hora:'08:00–12:00', creditos:2, nota:'4,7', color:'#a15ba0' }
    ],
    '2026-1': [
      { id:'JS', nombre:'Programación web', docente:'Laura Andrade', salon:'Lab 1', dia:1, hora:'08:00–10:00', creditos:4, nota:'4,5', color:'#258b68' },
      { id:'MAT', nombre:'Matemática discreta', docente:'Daniel Mora', salon:'Aula 103', dia:3, hora:'10:00–12:00', creditos:3, nota:'4,1', color:'#9761c5' }
    ]
  },
  modulos: {
    matricula: { titulo:'Matrícula', hijos:['requisitos','registro'] },
    requisitos: { titulo:'Req. Inscripción y Matrícula', padre:'matricula' },
    registro: { titulo:'Reg. de Unidades y Horario', padre:'matricula', pronto:true },
    plan: { titulo:'Plan de Estudios' },
    notas: { titulo:'Notas y boletín' },
    grado: { titulo:'Cursos Req. Grado' },
    bienestar: { titulo:'Actividades Bienestar U.' },
    propuesta: { titulo:'Inscribir Propuesta Grado' },
    ciecyt: { titulo:'Horas sociales (Ciecyt)' },
    solicitudes: { titulo:'Solicitudes', padre:'servicios' },
    paz: { titulo:'Paz y Salvo', padre:'servicios' },
    servicios: { titulo:'Servicios en Línea', hijos:['solicitudes','paz'] }
  }
};

export const actividadesBienestar = [
  { id: 'pausas', foto: 'movimiento', categoria: 'Salud y bienestar', nombre: 'Pausas activas para estudiantes', descripcion: 'Practica ejercicios cortos de movilidad y respiración para incorporar en tus jornadas de estudio.', fecha: '2026-12-09', hora: '4:00 p. m.', lugar: 'Aula múltiple', cupos: 12 },
  { id: 'fotografia', foto: 'fotografia', categoria: 'Cultura', nombre: 'Taller de fotografía con celular', descripcion: 'Explora la composición y el retrato con ejercicios guiados. Trae tu celular.', fecha: '2026-12-10', hora: '3:00 p. m.', lugar: 'Biblioteca', cupos: 6 },
  { id: 'voleibol', foto: 'deporte', categoria: 'Deporte', nombre: 'Encuentro recreativo de voleibol', descripcion: 'Participa en partidos cortos en equipos mixtos. Trae ropa deportiva y agua.', fecha: '2026-12-11', hora: '4:30 p. m.', lugar: 'Cancha múltiple', cupos: 0 },
  { id: 'lectura', foto: 'estudio', categoria: 'Cultura', nombre: 'Círculo de lectura del Putumayo', descripcion: 'Comparte cuentos y crónicas de la región en una conversación guiada. Puedes traer un texto breve.', fecha: '2026-12-12', hora: '10:00 a. m.', lugar: 'Biblioteca', cupos: 14 },
  { id: 'acuarela', foto: 'arte', categoria: 'Cultura', nombre: 'Taller de acuarela', descripcion: 'Experimenta con color y agua para pintar paisajes de la región. Se proporcionan materiales básicos.', fecha: '2026-12-14', hora: '2:30 p. m.', lugar: 'Aula múltiple', cupos: 9 },
  { id: 'organizacion', foto: 'equipo', categoria: 'Acompañamiento', nombre: 'Organiza tu semana académica', descripcion: 'Prepara un horario realista y divide tus entregas en tareas pequeñas con apoyo de otros estudiantes.', fecha: '2026-12-15', hora: '6:00 p. m.', lugar: 'Salón de Bienestar', cupos: 11 },
  { id: 'movilidad', foto: 'movimiento', categoria: 'Salud y bienestar', nombre: 'Movilidad y estiramientos', descripcion: 'Sesión guiada de baja intensidad con ejercicios que puedes adaptar a tu nivel.', fecha: '2026-12-16', hora: '4:00 p. m.', lugar: 'Aula múltiple', cupos: 8 },
  { id: 'voleibol-iniciacion', foto: 'deporte', categoria: 'Deporte', nombre: 'Iniciación al voleibol', descripcion: 'Aprende los fundamentos del saque y la recepción. La sesión es apta para principiantes.', fecha: '2026-12-17', hora: '4:30 p. m.', lugar: 'Cancha múltiple', cupos: 15 },
  { id: 'estudio', foto: 'estudio', categoria: 'Acompañamiento', nombre: 'Hábitos de estudio', descripcion: 'Taller de planeación semanal y preparación para evaluaciones.', fecha: '2026-12-02', hora: '2:00 p. m.', lugar: 'Salón de Bienestar', cupos: 0, cumplida: true }
];
