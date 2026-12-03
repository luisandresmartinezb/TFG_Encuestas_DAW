// Programado por Luis Andres.
// Prepara encuestas y recompensas de ejemplo para la presentación.
const topics = [
  'Hábitos digitales', 'Experiencia de compra', 'Ocio y cultura', 'Movilidad',
  'Servicios digitales', 'Deporte', 'Bibliotecas', 'Comercio local',
  'Espacios verdes', 'Formación', 'Atención al cliente', 'Envíos',
];

// Los datos que ya existen se conservan al reiniciar el servidor.
export async function seedDemo(db) {
  const surveys = db.collection('surveys');
  const rewards = db.collection('rewards');
  await Promise.all([
    ...topics.map((titulo, index) => {
      const id = -index - 1;
      return surveys.updateOne({ id }, {
        $setOnInsert: {
          id, titulo, descripcion: 'Comparte tu experiencia.',
          preguntas: ['¿Cómo valoras tu experiencia en este ámbito?'], activa: true,
        },
      }, { upsert: true });
    }),
    ...['Descuento de 5 €', 'Producto de demostración'].map((nombre, index) => {
      const id = -index - 1;
      return rewards.updateOne({ id }, {
        $setOnInsert: {
          id, nombre, descripcion: 'Disponible para demostrar el proceso de canje.',
          puntos: index === 0 ? 500 : 2000, activo: true,
        },
      }, { upsert: true });
    }),
  ]);
}
