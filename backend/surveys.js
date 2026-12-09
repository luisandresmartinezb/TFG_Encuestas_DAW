// Las fechas del calendario se guardan como YYYY-MM-DD y se comparan en hora de Madrid.
const calendario = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', dateStyle: 'short' });

export function diaEnMadrid(ahora = new Date()) {
  return calendario.format(ahora);
}

export function fechaValida(fecha) {
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const instante = new Date(fecha);
  return Number.isFinite(instante.getTime()) && instante.toISOString().slice(0, 10) === fecha;
}

export function estadoEncuesta(encuesta, dia) {
  if (!encuesta.activa) return 'pausada';
  if (encuesta.apertura && encuesta.apertura > dia) return 'programada';
  if (encuesta.cierre && encuesta.cierre < dia) return 'cerrada';
  return 'abierta';
}

// Las encuestas antiguas carecen de fechas y siguen abiertas mientras estén activas.
export function filtroEncuestasAbiertas(dia) {
  return {
    activa: true,
    $and: [
      { $or: [{ apertura: { $exists: false } }, { apertura: { $lte: dia } }] },
      { $or: [{ cierre: { $exists: false } }, { cierre: { $gte: dia } }] },
    ],
  };
}
