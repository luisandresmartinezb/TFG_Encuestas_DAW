// Programado por Luis Andres.
// API de Encuestados. Recibe las peticiones de Angular y guarda los datos en MongoDB.
import express from 'express';
import { MongoClient } from 'mongodb';
import { createHash, randomBytes, randomUUID, scrypt as derive, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { SURVEY_CREDIT } from './rewards.js';
import { diaEnMadrid, estadoEncuesta, fechaValida, filtroEncuestasAbiertas } from './surveys.js';
import { seedDemo } from './seed.js';

const scrypt = promisify(derive);
// La configuración fija cuántas valoraciones con comentario completan un ciclo del cheque.
const goal = Number(process.env.REWARD_GOAL ?? 8);
if (![8, 10].includes(goal)) throw new Error('REWARD_GOAL debe ser 8 o 10.');
// Abrimos la conexión una vez. Todas las rutas usan las mismas colecciones.
const client = new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017');
await client.connect();
const db = client.db(process.env.MONGODB_DB ?? 'encuestados');
const users = db.collection('users');
const sessions = db.collection('sessions');
const surveys = db.collection('surveys');
const rewards = db.collection('rewards');
// El índice del correo impide duplicar cuentas. El índice de sesiones retira las que ya han caducado.
await users.createIndex({ email: 1 }, { unique: true });
await sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
await surveys.createIndex({ id: 1 }, { unique: true });
await rewards.createIndex({ id: 1 }, { unique: true });
if (process.env.SEED_DEMO === 'true') await seedDemo(db);
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1500kb' }));
// Las peticiones que modifican datos deben traer un objeto JSON. Las respuestas de la API se entregan sin caché.
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET', 'HEAD'].includes(req.method) && !req.is('application/json')) {
    return next(failure(415, 'La solicitud debe enviarse en JSON.'));
  }
  if (!['GET', 'HEAD'].includes(req.method) &&
      (!req.body || typeof req.body !== 'object' || Array.isArray(req.body))) {
    return next(failure(400, 'Envía un objeto JSON.'));
  }
  next();
});

function failure(status, message) {
  return Object.assign(new Error(message), { status });
}
// Las rutas reutilizan estas validaciones para devolver errores de formulario coherentes.
function text(value, max, min = 0) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw failure(400, 'Revisa los campos del formulario.');
  }
  return value.trim();
}
// Convertimos el correo a minúsculas antes de guardarlo o buscar la cuenta.
function emailOf(value) {
  const email = text(value, 254, 1).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw failure(400, 'Correo no válido.');
  return email;
}
function integer(value, min, max) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw failure(400, 'Valor numérico no válido.');
  }
  return value;
}
function flag(value) {
  if (typeof value !== 'boolean') throw failure(400, 'Estado no válido.');
  return value;
}
// Guardamos una huella con una sal aleatoria. Al iniciar sesión calculamos de nuevo la huella y la comparamos.
async function passwordHash(password, salt = randomBytes(16).toString('hex')) {
  return salt + ':' + (await scrypt(password, salt, 64)).toString('hex');
}
// Si el correo no existe, el inicio de sesión sigue calculando una huella con este valor de referencia.
const dummy = await passwordHash(randomUUID());
// Los DTO seleccionan los campos que Angular recibe en cada respuesta.
const sessionDto = ({ nombre, email, rol }) => ({ nombre, email, rol });
const profileDto = (u) => ({
  correo: u.email, nombre: u.nombre, apellidos: u.apellidos ?? '', nick: u.nick ?? '',
  telefono: u.telefono ?? '', foto: u.foto ?? '',
});
const cookie = {
  httpOnly: true, sameSite: 'strict', secure: process.env.COOKIE_SECURE === 'true', path: '/api',
};
const lifetime = 7 * 86400_000;
const digest = (token) => createHash('sha256').update(token).digest('hex');
function sessionKey(req) {
  const token = /(?:^|;\s*)encuestados=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie ?? '')?.[1];
  return token ? digest(token) : null;
}
// La cookie identifica la sesión. MongoDB guarda su huella y la fecha de caducidad.
async function createSession(req, res, user) {
  const token = randomBytes(32).toString('hex');
  const previous = sessionKey(req);
  if (previous) await sessions.deleteOne({ _id: previous });
  await sessions.insertOne({ _id: digest(token), user: user._id, expires: new Date(Date.now() + lifetime) });
  res.cookie('encuestados', token, { ...cookie, maxAge: lifetime }).json(sessionDto(user));
}
// Antes de dar acceso, buscamos la sesión y comprobamos que la cuenta sigue activa.
async function signedIn(req, res, next) {
  const id = sessionKey(req);
  const session = id && await sessions.findOne({ _id: id, expires: { $gt: new Date() } });
  req.user = session && await users.findOne({ _id: session.user, activo: true });
  if (!req.user) throw failure(401, 'Inicia sesión con una cuenta activa.');
  next();
}
// Este middleware comprueba los permisos después de que signedIn haya identificado la cuenta.
function role(rol) {
  return (req, res, next) => {
    if (req.user.rol !== rol) throw failure(403, 'Tu cuenta no tiene permiso para esta acción.');
    next();
  };
}
async function newUser(email, nombre, password, rol = 'USER') {
  const user = {
    email, nombre, hash: await passwordHash(password), rol, activo: true,
    saldo: 0, progreso: 0, revision: 0, respuestas: [], cheques: [],
  };
  await users.insertOne(user);
  return user;
}
// El primer administrador puede crearse al arrancar con las variables de entorno.
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const email = emailOf(process.env.ADMIN_EMAIL);
  if (!await users.findOne({ email })) {
    await newUser(email, 'Administrador', text(process.env.ADMIN_PASSWORD, 128, 12), 'ADMIN');
  }
}
// La comprobación de salud incluye una consulta a MongoDB.
app.get('/api/health', async (req, res) => {
  await db.command({ ping: 1 });
  res.json({ ok: true });
});
// El registro público siempre crea una cuenta de usuario. Los roles se cambian desde administración.
app.post('/api/auth/register', async (req, res) => {
  const { email, nombre, password } = req.body;
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw failure(400, 'Usa una contraseña de 8 a 128 caracteres.');
  }
  const user = await newUser(emailOf(email), text(nombre, 80, 1), password);
  await createSession(req, res, user);
});
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await users.findOne({ email: emailOf(email) });
  const hash = user?.hash ?? dummy;
  const candidate = await passwordHash(typeof password === 'string' ? password.slice(0, 129) : '', hash.split(':')[0]);
  if (!timingSafeEqual(Buffer.from(hash), Buffer.from(candidate)) || !user?.activo) {
    throw failure(401, 'Correo o contraseña incorrectos, o cuenta desactivada.');
  }
  await createSession(req, res, user);
});
app.post('/api/auth/logout', async (req, res) => {
  const id = sessionKey(req);
  if (id) await sessions.deleteOne({ _id: id });
  res.clearCookie('encuestados', cookie).sendStatus(204);
});
// Express ejecuta los middleware en orden. Desde este punto se exige una sesión activa.
app.use('/api', signedIn);
app.get('/api/auth/me', (req, res) => res.json(sessionDto(req.user)));
app.get('/api/me/profile', (req, res) => res.json(profileDto(req.user)));
// La sesión determina qué perfil se modifica, aunque el formulario incluya un correo.
app.patch('/api/me/profile', async (req, res) => {
  const { nombre, apellidos, nick, telefono, foto } = req.body;
  if (typeof foto !== 'string' || foto.length > 1_398_150 ||
      (foto && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(foto))) {
    throw failure(400, 'Elige una imagen JPG, PNG o WebP de máximo 1 MB.');
  }
  const update = {
    nombre: text(nombre, 80, 1), apellidos: text(apellidos, 120), nick: text(nick, 40),
    telefono: text(telefono, 20), foto,
  };
  await users.updateOne({ _id: req.user._id }, { $set: update });
  res.json(profileDto({ ...req.user, ...update }));
});
// El administrador recibe los datos de gestión. Cada usuario recibe sus propias respuestas y canjes.
app.get('/api/workspace', async (req, res) => {
  const u = req.user;
  const admin = u.rol === 'ADMIN';
  const dia = diaEnMadrid();
  const [encuestas, premios, accounts] = await Promise.all([
    surveys.find(admin ? {} : filtroEncuestasAbiertas(dia), { projection: { _id: 0 } }).sort({ id: 1 }).toArray(),
    rewards.find(admin ? {} : { activo: true }, { projection: { _id: 0 } }).sort({ id: 1 }).toArray(),
    admin ? users.find({}, { projection: { nombre: 1, email: 1, rol: 1, activo: 1, respuestas: 1, cheques: 1 } }).toArray() : [],
  ]);
  res.json({
    encuestas: encuestas.map((encuesta) => ({ ...encuesta, estado: estadoEncuesta(encuesta, dia) })),
    premios, saldo: u.saldo, progreso: u.progreso, meta: goal, recompensaEncuesta: SURVEY_CREDIT,
    usuarios: accounts.map(({ nombre, email, rol, activo }) => ({ nombre, correo: email, rol, activo })),
    respuestas: admin ? accounts.flatMap((a) => a.respuestas) : u.respuestas,
    cheques: admin ? accounts.flatMap((a) => a.cheques) : u.cheques,
  });
});
// La revisión evita que dos peticiones gasten el mismo saldo o premien dos veces una encuesta. Si cambia, se vuelve a leer la cuenta.
async function updateWallet(userId, update) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const user = await users.findOne({ _id: userId, rol: 'USER', activo: true });
    if (!user) throw failure(403, 'Tu cuenta ya no puede hacer esta operación.');
    const { changes, result } = update(user);
    const write = await users.updateOne(
      { _id: userId, revision: user.revision, rol: 'USER', activo: true },
      { ...changes, $inc: { ...changes.$inc, revision: 1 } },
    );
    if (write.modifiedCount) return result;
  }
  throw failure(409, 'Hay otra operación en curso. Inténtalo de nuevo.');
}
// Validamos las estrellas y guardamos la respuesta y el abono en una sola operación.
app.post('/api/surveys/:id/responses', role('USER'), async (req, res) => {
  const id = Number(req.params.id);
  const survey = await surveys.findOne({ id, ...filtroEncuestasAbiertas(diaEnMadrid()) });
  if (!survey) throw failure(404, 'La encuesta no está disponible.');
  const { valores, estrellas } = req.body;
  integer(estrellas, 0, 5);
  const comentario = text(req.body.comentario, 1000);
  if (!Array.isArray(valores) || valores.length !== survey.preguntas.length) {
    throw failure(400, 'Responde todas las preguntas.');
  }
  valores.forEach((value) => integer(value, 0, 5));
  const respuesta = await updateWallet(req.user._id, (u) => {
    if (u.respuestas.some((r) => r.encuestaId === id)) throw failure(409, 'Ya respondiste esta encuesta.');
    const result = {
      id: randomUUID(), correo: u.email, encuestaId: id, titulo: survey.titulo,
      valores, estrellas, comentario, puntos: SURVEY_CREDIT, fecha: new Date().toISOString(),
    };
    return {
      result, changes: { $inc: { saldo: SURVEY_CREDIT }, $push: { respuestas: result } },
    };
  });
  res.status(201).json(respuesta);
});
// El canje descuenta el precio y queda pendiente hasta que un administrador confirme la entrega.
app.post('/api/rewards/:id/redemptions', role('USER'), async (req, res) => {
  const reward = await rewards.findOne({ id: Number(req.params.id), activo: true });
  if (!reward) throw failure(404, 'La recompensa no está disponible.');
  const canje = await updateWallet(req.user._id, (u) => {
    if (u.saldo < reward.puntos) throw failure(409, 'Saldo insuficiente.');
    if (u.cheques.some((c) => c.premioId === reward.id)) throw failure(409, 'Ya canjeaste esta recompensa.');
    const result = {
      id: randomUUID(), correo: u.email, premioId: reward.id, nombre: reward.nombre,
      puntos: reward.puntos, estado: 'pendiente', fecha: new Date().toISOString(),
    };
    return { result, changes: { $inc: { saldo: -reward.puntos }, $push: { cheques: result } } };
  });
  res.status(201).json(canje);
});
// Todas las rutas de este apartado requieren el rol de administrador.
app.use('/api/admin', role('ADMIN'));
// Cada catálogo tiene un contador. MongoDB incrementa el valor y devuelve el nuevo identificador en una sola operación.
async function nextId(key) {
  const counter = await db.collection('counters').findOneAndUpdate(
    { _id: key }, { $inc: { value: 1 } }, { upsert: true, returnDocument: 'after' },
  );
  return counter.value;
}
// Las dos fechas son opcionales. La fecha de cierre incluye todo ese día en Madrid.
app.post('/api/admin/surveys', async (req, res) => {
  const { titulo, descripcion, preguntas, marca = '', apertura = '', cierre = '' } = req.body;
  if ((apertura !== '' && !fechaValida(apertura)) || (cierre !== '' && !fechaValida(cierre))) {
    throw failure(400, 'Introduce fechas válidas para la encuesta.');
  }
  if (apertura && cierre && apertura > cierre) {
    throw failure(400, 'El último día debe ser igual o posterior al primero.');
  }
  if (!Array.isArray(preguntas) || preguntas.length < 1 || preguntas.length > 10) {
    throw failure(400, 'Introduce entre 1 y 10 preguntas.');
  }
  const survey = {
    id: await nextId('surveys'), titulo: text(titulo, 120, 1),
    descripcion: text(descripcion, 500), marca: text(marca, 80),
    preguntas: preguntas.map((p) => text(p, 250, 1)), activa: true,
    ...(apertura ? { apertura } : {}),
    ...(cierre ? { cierre } : {}),
  };
  await surveys.insertOne({ ...survey });
  res.status(201).json(survey);
});
// El catálogo guarda los importes en céntimos enteros. Angular convierte los euros antes de enviar el formulario.
app.post('/api/admin/rewards', async (req, res) => {
  const { nombre, descripcion, puntos } = req.body;
  const reward = {
    id: await nextId('rewards'), nombre: text(nombre, 120, 1), descripcion: text(descripcion, 500),
    puntos: integer(puntos, 1, 100000), activo: true,
  };
  await rewards.insertOne({ ...reward });
  res.status(201).json(reward);
});
// Encuestas y premios comparten el cambio de disponibilidad. El nombre del campo depende del catálogo.
for (const [path, collection, field] of [['surveys', surveys, 'activa'], ['rewards', rewards, 'activo']]) {
  app.patch('/api/admin/' + path + '/:id', async (req, res) => {
    const result = await collection.findOneAndUpdate(
      { id: Number(req.params.id) }, { $set: { [field]: flag(req.body[field]) } },
      { returnDocument: 'after', projection: { _id: 0 } },
    );
    if (!result) throw failure(404, 'El elemento no existe.');
    res.json(result);
  });
}
// El administrador puede gestionar otras cuentas. Al suspender una cuenta se eliminan sus sesiones.
app.patch('/api/admin/users/:email', async (req, res) => {
  const email = emailOf(req.params.email);
  if (email === req.user.email) throw failure(409, 'No puedes cambiar tus propios permisos.');
  const update = {};
  if ('activo' in req.body) update.activo = flag(req.body.activo);
  if ('rol' in req.body) {
    if (!['ADMIN', 'USER'].includes(req.body.rol)) throw failure(400, 'Rol no válido.');
    update.rol = req.body.rol;
  }
  const account = await users.findOneAndUpdate({ email }, { $set: update }, { returnDocument: 'after' });
  if (!account) throw failure(404, 'La cuenta no existe.');
  if (!account.activo) await sessions.deleteMany({ user: account._id });
  res.json({ nombre: account.nombre, correo: email, rol: account.rol, activo: account.activo });
});
// La entrega cambia el estado del canje. El saldo ya se descontó al solicitarlo.
app.patch('/api/admin/redemptions/:id', async (req, res) => {
  const result = await users.findOneAndUpdate(
    { 'cheques.id': req.params.id },
    // El operador posicional $ actualiza el cheque cuyo identificador coincidió en la consulta.
    { $set: { 'cheques.$.estado': 'entregado' } },
    { returnDocument: 'after', projection: { cheques: 1 } },
  );
  if (!result) throw failure(404, 'El canje no existe.');
  res.json(result.cheques.find((c) => c.id === req.params.id));
});
// Las URL desconocidas y los errores de las rutas devuelven el mismo formato JSON.
app.use((req, res) => res.status(404).json({ error: { message: 'Ruta no encontrada.' } }));
app.use((error, req, res, next) => {
  // MongoDB usa el código 11000 para avisar de un valor duplicado en un índice único.
  const status = error.code === 11000 ? 409 : error.status ?? 500;
  if (status >= 500) console.error(error);
  const message = status === 500 ? 'Error interno del servidor.'
    : error.code === 11000 ? 'El correo ya está registrado.' : error.message;
  res.status(status).json({ error: { message } });
});
app.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1', () => {
  console.log('Encuestados API en el puerto ' + (process.env.PORT ?? 3000));
});
