# SIGEDIN estudiantil en React

Prototipo académico de demostración con datos ficticios. Los trámites, notas y cuentas se simulan en el navegador. El proyecto no está afiliado al portal institucional.

Abre esta carpeta `frontend` en VS Code. Desde su terminal ejecuta:

```powershell
npm install
npm run dev
```

Abre la dirección que indique Vite, normalmente http://localhost:5173. Para generar la versión de entrega compilada usa `npm run build`.

Los datos ficticios están en `src/datos.js`. El menú sigue las capturas del perfil de estudiante. Los interiores de las pantallas secundarias son simulados.

## Verificación de mejoras

- Expande Matrícula o Servicios en Línea y comprueba los submenús y el enlace activo.
- Cambia de periodo en Inicio, abre una asignatura y márcala como favorita.
- Activa el modo oscuro y recarga para comprobar la persistencia.
- Reduce el ancho de la ventana, abre el menú móvil y revisa el horario apilado.
- Selecciona Imprimir / PDF para guardar el horario desde el diálogo del navegador.
- Crea un registro en Solicitudes o Inscribir Propuesta Grado. Recarga y prueba el filtro.

## Actividades de Bienestar

En Actividades Bienestar U., la sede Mocoa muestra anuncios de demostración. Inscribirse descuenta un cupo y cancelar lo devuelve. La inscripción se conserva al recargar. Los ejemplos sin cupos y con asistencia cumplida permiten probar los estados sin acciones disponibles. Edita los anuncios en `src/datos.js`.

## Créditos de fotos

Fotos ilustrativas de Pexels, incluidas localmente.

- [Movimiento](https://www.pexels.com/photo/group-yoga-class-with-stretching-exercise-indoors-29788476/)
- [Fotografía](https://www.pexels.com/photo/hands-of-a-person-holding-a-smartphone-taking-photos-8837944/)
- [Voleibol](https://www.pexels.com/photo/volleyball-players-in-action-on-indoor-court-32681156/)
- [Estudio](https://www.pexels.com/photo/people-studying-in-library-8199762/)
- [Arte](https://www.pexels.com/photo/hands-preparing-art-supplies-in-creative-workshop-37442202/)
- [Trabajo en equipo](https://www.pexels.com/photo/a-college-student-using-a-laptop-6684514/)

## Vistas académicas y trámites

- Inicio: horario por día y hora, favoritos y vista móvil.
- Matrícula: progreso de documentos aprobados y constancias de demostración.
- Plan de estudios: avance, semestres desplegables y malla.
- Notas y boletín: cortes calculados por periodo y opción de impresión.
- Cursos requisito: filtros por sede y tipo e inscripción local.
- Propuestas y Solicitudes: creación, radicado y consulta de estado.
- Horas sociales y Paz y Salvo: constancias de demostración. Usa Guardar como PDF en el diálogo de impresión.

La simulación solo escribe en el almacenamiento del navegador. No hay servicios remotos ni autenticación real.

## Agenda y simulador de notas

- Bienestar: revisa los cruces con el horario activo, inscríbete y abre Mis inscripciones. Añadir al calendario descarga un archivo ICS para importar en tu calendario.
- Inicio: Mi agenda resume una clase del horario, la próxima actividad inscrita y la última solicitud.
- Notas y boletín: en el periodo activo, elige una materia y prueba una nota del examen. Los cálculos son de demostración y no modifican el boletín.

## Seguimiento y requisitos de graduación

- Busca pantallas y materias desde la cabecera.
- Abre Calendario académico desde el perfil y filtra clases, fechas del periodo o actividades inscritas.
- En Plan de estudios, abre Requisitos para graduarme para consultar el avance de créditos, horas y otros requisitos simulados.
- En Solicitudes, abre un detalle para consultar la línea de tiempo de un caso de práctica o de un registro nuevo.
- En Requisitos de matrícula, prueba el periodo abierto con archivos PDF ficticios. El escenario guarda el nombre y el estado de los documentos.
