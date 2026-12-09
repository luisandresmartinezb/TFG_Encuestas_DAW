// Programado por Luis Andres.
// Calcula el saldo que se añade y el progreso hacia el cheque según las estrellas.
export function calculateReward(stars, comment, progress, goal) {
  // Hasta tres estrellas, el importe depende solo de la puntuación y el progreso se conserva.
  if (stars <= 1) return { credit: 0, progress };
  if (stars <= 3) return { credit: 500, progress };
  // A partir de cuatro estrellas, el comentario aporta un paso al progreso del cheque.
  if (!comment.trim()) return { credit: 0, progress };
  // Al alcanzar la meta se abonan 2.000 céntimos y comienza un nuevo ciclo.
  const next = progress + 1;
  return next >= goal ? { credit: 2000, progress: 0 } : { credit: 0, progress: next };
}
