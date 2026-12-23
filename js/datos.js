// Datos de DEMOSTRACIÓN. Nada de esto es contenido real de Muller Home.
const P = (id, titulo, op, tipo, dep, ciudad, barrio, precio, dorm, banos, m2, terreno, coch, car, video, agente, x, y, fotos, desc) => ({ id, titulo, op, tipo, dep, ciudad, barrio, precio, dorm, banos, m2, terreno, coch, car, video, agente, x, y, fotos, desc });
export const PROPIEDADES = [
  P("MH-101", "Casa con patio y doble altura", "venta", "Casa", "Capital", "Asunción", "Villa Morra", 1950000000, 4, 3, 310, 420, 2, ["Patio o jardín", "Cochera", "Seguridad", "Acepta mascotas"], true, "norte", 52, 44, ["casa-patio", "casa-patio-2", "estar", "cocina", "dormitorio", "bano", "casa-noche"], "Casa en dos plantas organizada alrededor del patio. La sala abre por completo al exterior y la planta alta reúne los dormitorios."),
  P("MH-102", "Departamento con terraza al poniente", "alquiler", "Departamento", "Capital", "Asunción", "Carmelitas", 6800000, 2, 2, 96, 0, 1, ["Cochera", "Seguridad", "Amoblado"], true, "norte", 64, 36, ["terraza", "estar-noche", "cocina-2", "dormitorio-2", "edificio"], "Dos dormitorios con terraza propia y cochera. Se entrega amoblado."),
  P("MH-103", "Quinta con piscina y arboleda", "venta", "Quinta", "Cordillera", "San Bernardino", "Centro", 1380000000, 3, 2, 240, 1800, 4, ["Piscina", "Patio o jardín", "Cochera", "Acepta mascotas"], true, "sur", 90, 26, ["quinta", "quinta-noche", "estar-2", "dormitorio-3", "cocina-4"], "Casa quinta de una planta con galería, piscina y terreno arbolado."),
  P("MH-104", "Oficina en planta abierta", "alquiler", "Oficina", "Capital", "Asunción", "Las Mercedes", 9500000, 0, 2, 140, 0, 3, ["Cochera", "Seguridad"], false, "indep", 46, 32, ["oficina", "edificio-2", "edificio-noche-2"], "Planta libre con luz en dos frentes, lista para equipar."),
  P("MH-105", "Terreno en esquina", "venta", "Terreno", "Central", "Luque", "Cuarto Barrio", 620000000, 0, 0, 0, 720, 0, [], false, "sur", 78, 48, ["terreno"], "Terreno en esquina, sobre calle empedrada y con servicios en el frente."),
  P("MH-106", "Local comercial con vidriera doble", "alquiler", "Local comercial", "Central", "Fernando de la Mora", "Zona Norte", 7200000, 0, 1, 118, 0, 2, ["Cochera"], true, "norte", 68, 64, ["local", "local-noche", "local-interior"], "Local a la calle con dos vidrieras y depósito al fondo."),
  P("MH-107", "Departamento de un dormitorio", "temporal", "Departamento", "Capital", "Asunción", "Recoleta", 280000, 1, 1, 48, 0, 1, ["Amoblado", "Seguridad", "Piscina"], true, "indep", 58, 52, ["dormitorio-noche", "estar-3", "bano-2", "edificio-noche"], "Unidad equipada para estadías cortas. El valor es por noche."),
  P("MH-108", "Casa familiar de una planta", "alquiler", "Casa", "Central", "Lambaré", "Santa Rosa", 5400000, 3, 2, 170, 360, 2, ["Patio o jardín", "Cochera", "Acepta mascotas"], false, "sur", 38, 70, ["casa-noche-2", "cocina-5", "estar-4", "dormitorio-4"], "Tres dormitorios en una sola planta, con patio al fondo."),
  P("MH-109", "Piso alto con vista abierta", "venta", "Departamento", "Capital", "Asunción", "Carmelitas", 1120000000, 3, 3, 165, 0, 2, ["Cochera", "Seguridad", "Piscina"], true, "norte", 66, 30, ["edificio-noche-3", "terraza-noche-2", "estar-noche-2", "dormitorio-5", "cocina-3"], "Tres dormitorios en piso alto, con terraza corrida y dos cocheras."),
  P("MH-110", "Quinta para fines de semana", "temporal", "Quinta", "Cordillera", "San Bernardino", "Ciervo Cuá", 950000, 4, 3, 260, 2100, 6, ["Piscina", "Patio o jardín", "Amoblado", "Acepta mascotas"], true, "sur", 94, 34, ["quinta-2", "quinta-3", "terraza-2", "cocina-6"], "Quinta equipada con piscina y espacio al aire libre. El valor es por noche."),
];
// Longitud y latitud. Son propiedades de ejemplo: el punto cae en el barrio, no en una dirección real.
export const UBICACION = {
  "MH-101": [-57.5807, -25.2880], "MH-102": [-57.5745, -25.2835], "MH-103": [-57.2958, -25.3088], "MH-104": [-57.6128, -25.2806], "MH-105": [-57.5065, -25.2718],
  "MH-106": [-57.5400, -25.3110], "MH-107": [-57.5862, -25.2978], "MH-108": [-57.6329, -25.3397], "MH-109": [-57.5700, -25.2775], "MH-110": [-57.2981, -25.2968],
};
export const AGENTES = {
  norte: { nombre: "Inmobiliaria Demo Norte", tipo: "Agencia", texto: "Perfil de ejemplo para una agencia con cartera residencial y comercial." },
  sur: { nombre: "Inmobiliaria Demo Sur", tipo: "Agencia", texto: "Perfil de ejemplo para una agencia con casas, terrenos y quintas." },
  indep: { nombre: "Agente Demo", tipo: "Agente independiente", texto: "Perfil de ejemplo para un agente que publica su propia cartera." },
};
export const CARACTERISTICAS = ["Cochera", "Piscina", "Patio o jardín", "Amoblado", "Acepta mascotas", "Seguridad"];
export const OPS = { venta: "Venta", alquiler: "Alquiler", temporal: "Alquiler temporal" };
export const SERVICIOS = [
  ["foto", "Fotografía profesional", "Sesión en la propiedad y edición de cada imagen: exteriores, interiores y detalles.", "estar"],
  ["video", "Video inmobiliario", "Recorrido filmado y editado para web y redes.", "casa-noche"],
  ["integral", "Producción integral", "Fotografía, video y piezas para difusión en una sola sesión.", "equipo"],
  ["cartera", "Producción para agencias y agentes", "Cobertura continua para presentar una cartera completa con el mismo criterio.", "edificio"],
  ["redes", "Contenido para redes", "Piezas adaptadas a cada formato, a partir de tu producción.", "terraza"],
  ["promo", "Promoción y posicionamiento", "Difusión de tu cartera en el portal y en canales digitales.", "local"],
];
// Servicios de producción con precios reales de Muller Home (IVA incluido, en guaraníes).
const FI = "Fotografía inmobiliaria (interior y exterior)", VI = "Video infográfico para redes sociales", DU = "Duración de 30 segundos a 1 minuto", DR = "Tomas aéreas con drone", H = "1 video horizontal", R = "1 video reel vertical 9:16";
export const PLANES = [
  { id: "rookie", nombre: "Cápsula Rookie", precio: 435000, incluye: [FI, VI, H, DU, DR, "Calidad 720p a 1080p"], formatos: ["h", "foto"] },
  { id: "ava", nombre: "Cápsula Ava", precio: 527000, incluye: [FI, VI, H, R, DU, DR, "Calidad 1080p a 4K"], formatos: ["h", "v", "foto"] },
  { id: "pro", nombre: "Cápsula Pro", precio: 677000, incluye: [FI, VI, H, R, DU, DR, "Calidad 1080p a 4K", "Tomas de video en crudo", "Fotografías en formato RAW"], formatos: ["h", "v", "crudo", "foto"] },
  { id: "agente", nombre: "Cápsula Tipo Agente", precio: 459000, incluye: ["Filmación del agente en el inmueble", "Fotografía inmobiliaria", "Subtítulos y grabación de audio", "1 video en formato reel", DU, DR, "Calidad 1080p"], formatos: ["v", "foto"] },
  { id: "simple", nombre: "Fotografía Simple", precio: 320000, incluye: [FI, DR, "Edición"], formatos: ["foto"] },
  { id: "ia", nombre: "Adicional + AI", precio: 300000, adicional: true, incluye: ["Animaciones especiales de construcción o loteamiento, para propiedades de alto valor comercial y proyección"], formatos: ["ia", "foto"] },
];
export const ESTADOS = ["Solicitud recibida", "Pendiente de coordinación", "Agendado", "Producción realizada", "En edición", "Disponible para revisión", "Entregado"];
export const ETAPAS = ["Nuevo contacto", "Cotización", "Negociación", "Servicio contratado", "En producción", "Entregado"];
export const ROLES = ["Administrador general", "Comercial", "Coordinador", "Fotógrafo", "Videógrafo", "Editor"];
export const PRODUCCIONES = [
  { id: "p1", nombre: "Casa con patio", tipo: "Residencial", servicio: "Fotografía + video", lugar: "Villa Morra, Asunción", fotos: ["casa-patio", "casa-patio-2", "estar", "cocina", "dormitorio", "bano", "casa-noche"], linea: "La casa se entiende desde el patio: ahí empieza y termina el recorrido." },
  { id: "p2", nombre: "Terraza al poniente", tipo: "Residencial", servicio: "Fotografía", lugar: "Carmelitas, Asunción", fotos: ["terraza-noche", "terraza", "estar-noche", "dormitorio-2"], linea: "Una sola hora de luz para contar por qué alguien viviría acá." },
  { id: "p3", nombre: "Quinta y arboleda", tipo: "Residencial", servicio: "Fotografía + video", lugar: "San Bernardino", fotos: ["quinta", "quinta-noche", "estar-2", "cocina-4"], linea: "Dos sesiones, de día y al anochecer, para mostrar los dos usos de la casa." },
  { id: "p4", nombre: "Planta abierta", tipo: "Comercial", servicio: "Fotografía", lugar: "Las Mercedes, Asunción", fotos: ["oficina", "edificio-2", "edificio-noche-2"], linea: "Mostrar el espacio libre sin que se vea vacío." },
  { id: "p5", nombre: "Vidriera doble", tipo: "Comercial", servicio: "Video", lugar: "Fernando de la Mora", fotos: ["local-noche", "local", "local-interior"], linea: "El local visto como lo ve quien pasa por la vereda." },
];
const GB = 1024 ** 3, MB = 1024 ** 2;
export const INICIAL = {
  v: 3, total: 20 * GB, favoritos: [], estadoProp: {}, destacadas: ["MH-101", "MH-109", "MH-103", "MH-107"],
  titular: ["Una propiedad.", "Otra perspectiva."],
  planes: PLANES,
  solicitudes: [
    { id: "S-0003", cliente: "Cliente Demo", servicio: "Fotografía Simple", propiedad: "Departamento en Recoleta", direccion: "Recoleta, Asunción", fecha: "2027-01-14", franja: "Mañana", estado: 1 },
  ],
  trabajos: [
    { id: "T-12", cliente: "Cliente Demo", nombre: "Casa con patio", servicio: "Cápsula Pro", direccion: "Villa Morra, Asunción", fecha: "2026-12-10", estado: 6, resp: "Usuario 04", fotos: ["casa-patio", "casa-patio-2", "estar", "cocina", "dormitorio", "bano", "casa-noche"], bytes: 4.6 * GB },
    { id: "T-13", cliente: "Cliente Demo", nombre: "Quinta y arboleda", servicio: "Cápsula Pro", direccion: "San Bernardino", fecha: "2026-11-24", estado: 6, resp: "Usuario 05", fotos: ["quinta", "quinta-noche", "estar-2", "cocina-4"], bytes: 3.9 * GB },
    { id: "T-14", cliente: "Cliente Demo", nombre: "Terraza al poniente", servicio: "Fotografía Simple", direccion: "Carmelitas, Asunción", fecha: "2026-12-18", estado: 4, resp: "Usuario 07", fotos: ["terraza-noche"], bytes: 1.2 * GB },
    { id: "T-15", cliente: "Agencia Demo Norte", nombre: "Vidriera doble", servicio: "Cápsula Rookie", direccion: "Fernando de la Mora", fecha: "2026-12-21", estado: 3, resp: "Usuario 06", fotos: ["local-noche", "local"], bytes: 2.4 * GB },
    { id: "T-16", cliente: "Agencia Demo Sur", nombre: "Planta abierta", servicio: "Fotografía Simple", direccion: "Las Mercedes, Asunción", fecha: "2026-12-28", estado: 2, resp: "Usuario 04", fotos: ["oficina"], bytes: .6 * GB },
  ],
  crm: [
    ["Agencia Demo Centro", "Producción para agencias", 0], ["Propietario Demo", "Fotografía Simple", 0], ["Constructora Demo", "Cápsula Pro", 1], ["Agente Demo", "Contenido para redes", 2], ["Agencia Demo Sur", "Fotografía Simple", 3], ["Cliente Demo", "Fotografía Simple", 4], ["Agencia Demo Norte", "Cápsula Rookie", 4], ["Cliente Demo", "Cápsula Pro", 5],
  ].map(([cliente, servicio, etapa], i) => ({ id: "C" + i, cliente, servicio, etapa, resp: "Usuario 0" + (2 + i % 2) })),
  agenda: [
    { dia: 0, hora: "09:00", cliente: "Agencia Demo Norte", lugar: "Fernando de la Mora", pro: "Usuario 06" }, { dia: 1, hora: "08:30", cliente: "Agencia Demo Sur", lugar: "Las Mercedes", pro: "Usuario 04" },
    { dia: 1, hora: "08:30", cliente: "Propietario Demo", lugar: "Lambaré", pro: "Usuario 04" }, { dia: 3, hora: "17:30", cliente: "Constructora Demo", lugar: "Carmelitas", pro: "Usuario 05" }, { dia: 4, hora: "10:00", cliente: "Cliente Demo", lugar: "Recoleta", pro: "Usuario 04" },
  ],
  usuarios: ["Administrador general", "Comercial", "Comercial", "Fotógrafo", "Fotógrafo", "Videógrafo", "Editor", "Editor", "Coordinador", "Coordinador"].map((rol, i) => ({ nombre: "Usuario " + String(i + 1).padStart(2, "0"), rol, activo: true })),
};
export { GB, MB };
