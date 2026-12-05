export const documentos = [
  ['Registro de materias firmado', 'Adjunta el registro de unidades firmado por el estudiante.', true],
  ['Recibo de pago de matrícula', 'Conserva el comprobante de pago correspondiente al periodo de matrícula.', true],
  ['Paz y salvo del semestre anterior', 'Consulta el documento del periodo previo. Para reingresos es opcional.', true],
  ['Otros documentos', 'Espacio para documentación complementaria.', false],
];

export const semestres = [
  [['Introducción al software',3,4.4],['Lógica matemática',3,4.1],['Comunicación',2,4.6],['Fundamentos de computación',2,4.3],['Inglés I',2,4.2],['Vida universitaria',1,4.8]],
  [['Programación I',3,4.5],['Matemática discreta',3,4.04],['Bases de datos I',2,4.3],['Inglés II',2,4.0],['Ética',2,4.6],['Taller de innovación',1,4.7]],
  [['Programación II',3,4.5],['Estructuras de datos',3,4.2],['Bases de datos II',3,4.4],['Estadística',2,3.9],['Inglés III',2,4.3],['Electiva profesional I',2,4.6]],
  [['Programación web',3,4.47],['Sistemas operativos',2,4.2],['Redes I',2,4.0],['Ingeniería de requisitos',2,4.4],['Electiva profesional II',2,4.5],['Inglés IV',2,4.3],['Taller de pruebas',1,4.7],['Cultura digital',1,4.8]],
  [['Arquitectura de software',2,4.2],['Redes II',2,4.3],['Proyecto de software II',2,4.6],['Diseño de interfaces',2,4.5],['Calidad de software',2,4.4],['Seminario de investigación',1,4.1],['Emprendimiento',1,4.7]]
];

export const ofertaGrado = [
  { id:'ajedrez', tipo:'Deporte formativo', nombre:'Ajedrez', sede:'Mocoa', docente:'Andrés Vidal', horario:'Lunes · 15:00', usados:8, total:16, cerrado:true },
  { id:'atletismo', tipo:'Deporte formativo', nombre:'Atletismo', sede:'Mocoa', docente:'Andrés Vidal', horario:'Martes · 15:00', usados:20, total:40 },
  { id:'danza', tipo:'Deporte formativo', nombre:'Danza', sede:'Mocoa', docente:'Nora Fuentes', horario:'Jueves · 16:00', usados:24, total:24 },
  { id:'ingles', tipo:'Inglés', nombre:'Inglés conversacional', sede:'Mocoa', docente:'Clara Reyes', horario:'Miércoles · 14:00', usados:16, total:25 },
  { id:'frances', tipo:'Francés', nombre:'Francés básico', sede:'Sibundoy', docente:'Paula Medina', horario:'Viernes · 14:00', usados:9, total:20 },
  { id:'voleibol-grado', tipo:'Deporte formativo', nombre:'Voleibol', sede:'Sibundoy', docente:'Andrés Vidal', horario:'Sábado · 09:00', usados:12, total:30 }
];

export const convocatorias = [
  { id:'2026-2', titulo:'Convocatoria 2026-2 · Activa', activa:true },
  { id:'2026-1', titulo:'Convocatoria 2026-1 · Cerrada', activa:false }
];

export const horasSociales = [
  { id:'alfabetizacion', nombre:'Alfabetización digital comunitaria', supervisor:'Elena Cabrera', horas:40, estado:'Finalizada' },
  { id:'feria', nombre:'Acompañamiento a la feria tecnológica', supervisor:'Tomás Arias', horas:20, estado:'Finalizada' },
];

export const prerrequisitos = {
  'Programación I': ['Introducción al software', 'Lógica matemática'],
  'Matemática discreta': ['Lógica matemática'],
  'Bases de datos I': ['Fundamentos de computación'],
  'Inglés II': ['Inglés I'],
  'Programación II': ['Programación I'],
  'Estructuras de datos': ['Programación I', 'Matemática discreta'],
  'Bases de datos II': ['Bases de datos I'],
  'Estadística': ['Matemática discreta'],
  'Inglés III': ['Inglés II'],
  'Electiva profesional I': ['Programación I'],
  'Programación web': ['Programación II', 'Bases de datos II'],
  'Sistemas operativos': ['Fundamentos de computación'],
  'Redes I': ['Fundamentos de computación'],
  'Ingeniería de requisitos': ['Comunicación', 'Programación II'],
  'Electiva profesional II': ['Electiva profesional I'],
  'Inglés IV': ['Inglés III'],
  'Taller de pruebas': ['Programación II'],
  'Cultura digital': ['Vida universitaria'],
  'Arquitectura de software': ['Ingeniería de requisitos', 'Estructuras de datos'],
  'Redes II': ['Redes I'],
  'Proyecto de software II': ['Programación web', 'Ingeniería de requisitos'],
  'Diseño de interfaces': ['Programación web'],
  'Calidad de software': ['Taller de pruebas'],
  'Seminario de investigación': ['Estadística'],
  'Emprendimiento': ['Taller de innovación'],
  'Programación Frontend': ['Programación web', 'Diseño de interfaces'],
  'Metodología de desarrollo de software': ['Ingeniería de requisitos', 'Arquitectura de software'],
  'Electiva complementaria I': ['Seminario de investigación'],
  'Proyecto de software III': ['Proyecto de software II', 'Calidad de software'],
  'Telemática': ['Redes II', 'Sistemas operativos'],
  'Electiva profesional III': ['Electiva profesional II'],
};

export const solicitudesDemo = [
  { id:'DEMO-001', vista:'solicitudes', modalidad:'Certificado', asunto:'Certificado de matrícula', descripcion:'Consulta de demostración sobre un certificado.', estado:'En revisión', historial:[
    { estado:'Radicada', fecha:'2026-12-01', observacion:'La solicitud fue registrada.' },
    { estado:'En revisión', fecha:'2026-12-02', observacion:'Registro académico está comprobando la matrícula.' }
  ] },
  { id:'DEMO-002', vista:'solicitudes', modalidad:'Actualización de datos', asunto:'Actualizar teléfono de contacto', descripcion:'Ejemplo con el trámite completado.', estado:'Resuelta', historial:[
    { estado:'Radicada', fecha:'2026-11-25', observacion:'La solicitud fue registrada.' },
    { estado:'En revisión', fecha:'2026-11-26', observacion:'Se verificó la información de ejemplo.' },
    { estado:'Resuelta', fecha:'2026-11-27', observacion:'El trámite de demostración se completó.' }
  ] }
];
