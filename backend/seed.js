// Programado por Luis Andres.
// Prepara encuestas y recompensas de ejemplo para la presentación.
const topics = [
  'Hábitos digitales', 'Experiencia de compra', 'Ocio y cultura', 'Movilidad',
  'Servicios digitales', 'Deporte', 'Bibliotecas', 'Comercio local',
  'Espacios verdes', 'Formación', 'Atención al cliente', 'Envíos',
];

// Los identificadores negativos reservan espacio para los ejemplos sin usar los del contador de administración.
const catalogoEncuestas = [
  [-101, 'Cinesa', 'Cine: experiencia en sala', 'Valora la compra de entradas y la experiencia durante la película.', ['¿Cómo valoras la facilidad para comprar entradas?', '¿Cómo valoras la imagen, el sonido y la comodidad de la sala?']],
  [-102, 'El Corte Inglés', 'Compras: experiencia en tienda', 'Valora una compra reciente en una tienda física o en línea.', ['¿Cómo valoras la facilidad para encontrar el producto?', '¿Cómo valoras la relación calidad-precio?']],
  [-103, 'McDonald’s', 'Comida: menú de hamburguesa', 'Valora el último menú de hamburguesa que hayas probado.', ['¿Cómo valoras el sabor?', '¿Cómo valoras el tamaño de las raciones y el precio?']],
  [-104, 'Norma Cómics', 'Cómics: tiendas especializadas', 'Valora una visita a una tienda de cómics, manga o novela gráfica.', ['¿Cómo valoras la variedad del catálogo?', '¿Cómo valoras la atención y las recomendaciones?']],
  [-105, 'Fnac', 'Música: tiendas de discos e instrumentos', 'Valora una compra de música, instrumentos o accesorios.', ['¿Cómo valoras la variedad de productos?', '¿Cómo valoras la información y el asesoramiento?']],
];

const catalogoPremios = [
  [-101, 'Vale para cine', 'Recompensa de demostración para una entrada de cine.', 1000],
  [-102, 'Descuento en cómics', 'Recompensa de demostración para cómics o manga.', 500],
  [-103, 'Vale para música', 'Recompensa de demostración para discos o accesorios.', 1500],
  [-104, 'Vale para restaurantes', 'Recompensa de demostración para un menú.', 1200],
  [-105, 'Vale de compras', 'Recompensa de demostración para una compra en tienda.', 2500],
];
// Los datos que ya existen se conservan al reiniciar el servidor.
export async function seedDemo(db) {
  const surveys = db.collection('surveys');
  const rewards = db.collection('rewards');
  // Los upserts insertan los ejemplos que faltan. Para las encuestas de marca también sincronizan ese campo.
  await Promise.all([
    ...catalogoEncuestas.map(([id, marca, titulo, descripcion, preguntas]) =>
      surveys.updateOne({ id }, {
          $set: { marca },
        $setOnInsert: { id, titulo, descripcion, preguntas, activa: true },
      }, { upsert: true }),
    ),
    ...catalogoPremios.map(([id, nombre, descripcion, puntos]) =>
      rewards.updateOne({ id }, {
        $setOnInsert: { id, nombre, descripcion, puntos, activo: true },
      }, { upsert: true }),
    ),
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
