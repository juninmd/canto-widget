import type { planner as source } from "../pt-BR/planner";

export const planner: Record<keyof typeof source, string> = {
  "planner.tab": "Planificador",
  "planner.subtitle": "Tus tareas a lo largo de la semana y los próximos días",
  "planner.loading": "cargando la semana",
  "planner.prevWeek": "semana anterior",
  "planner.nextWeek": "semana siguiente",
  "planner.today": "hoy",
  "planner.dayAria": "{date}: {total} tareas, {open} pendientes, {events} eventos",
  "planner.emptyDay": "Ninguna tarea en este día",
  "planner.emptyDayHint": "Escribe arriba para añadir directamente al día seleccionado.",
  "planner.copy": "copiar resumen",
  "planner.copied": "¡copiado!",
  "planner.moveTo": "mover a",
  "planner.moveTask": "mover {title} a otro día",
  "planner.events": "eventos del día",
  "planner.until": "hasta {time}",
  "planner.tasksHeading": "tareas de {date}",
  "planner.pending": "{n} pendientes",
  "search.groupPlanner": "tareas de otros días",
};
