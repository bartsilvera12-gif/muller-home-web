// Datos de DEMOSTRACIÓN. Nada de esto es contenido real de Muller Home.
const haceDias = n => new Date(Date.now() - n * 864e5).toLocaleDateString("sv");
const P = (id, titulo, op, tipo, dep, ciudad, barrio, precio, dorm, banos, m2, terreno, coch, car, video, agente, x, y, fotos, desc) => ({ id, titulo, op, tipo, dep, ciudad, barrio, precio, dorm, banos, m2, terreno, coch, car, video, agente, x, y, fotos, desc, estado: id === "MH-106" ? "reservada" : "disponible", desde: haceDias(+id.slice(-2) * 3 - 3) });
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
// Agentes de ejemplo de cada inmobiliaria, con algunas de sus propiedades
for (const [id, nombre, inmo, suyas] of [["norte-1", "Agente Demo Uno", "norte", ["MH-101", "MH-102"]], ["norte-2", "Agente Demo Dos", "norte", ["MH-109"]], ["sur-1", "Agente Demo Tres", "sur", ["MH-103", "MH-105"]]]) {
  AGENTES[id] = { nombre, tipo: "Agente", texto: "", inmo }; for (const p of PROPIEDADES) if (suyas.includes(p.id)) p.agente = id;
}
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
export const PRODUCCIONES = [
  { id: "p1", nombre: "Casa con patio", tipo: "Residencial", servicio: "Fotografía + video", lugar: "Villa Morra, Asunción", fotos: ["casa-patio", "casa-patio-2", "estar", "cocina", "dormitorio", "bano", "casa-noche"], linea: "La casa se entiende desde el patio: ahí empieza y termina el recorrido." },
  { id: "p2", nombre: "Terraza al poniente", tipo: "Residencial", servicio: "Fotografía", lugar: "Carmelitas, Asunción", fotos: ["terraza-noche", "terraza", "estar-noche", "dormitorio-2"], linea: "Una sola hora de luz para contar por qué alguien viviría acá." },
  { id: "p3", nombre: "Quinta y arboleda", tipo: "Residencial", servicio: "Fotografía + video", lugar: "San Bernardino", fotos: ["quinta", "quinta-noche", "estar-2", "cocina-4"], linea: "Dos sesiones, de día y al anochecer, para mostrar los dos usos de la casa." },
  { id: "p4", nombre: "Planta abierta", tipo: "Comercial", servicio: "Fotografía", lugar: "Las Mercedes, Asunción", fotos: ["oficina", "edificio-2", "edificio-noche-2"], linea: "Mostrar el espacio libre sin que se vea vacío." },
  { id: "p5", nombre: "Vidriera doble", tipo: "Comercial", servicio: "Video", lugar: "Fernando de la Mora", fotos: ["local-noche", "local", "local-interior"], linea: "El local visto como lo ve quien pasa por la vereda." },
];
// Notas de ejemplo: las reales se cargan en el ERP (Fotografía › Planes y página web › Noticias)
export const NOTICIAS = [
  { id: "n1", titulo: "Qué mirar en la primera visita a una casa", fecha: "2026-12-21", resumen: "Una lista corta para recorrerla sin olvidarte de nada.", fotos: ["casa-patio-2"], texto: "Andá de día y, si podés, volvé a otra hora. La luz y el ruido de la calle cambian mucho entre la mañana y la noche.\n\nAbrí canillas, probá los tomas y mirá los techos y las esquinas: las manchas de humedad suelen aparecer ahí primero.\n\nPreguntá qué gastos fijos tiene la propiedad y qué queda incluido en el precio. Anotalo en el momento, para poder comparar después." },
  { id: "n2", titulo: "Antes de firmar un alquiler", fecha: "2026-12-14", resumen: "Los puntos que conviene dejar por escrito.", fotos: ["estar-3"], texto: "Leé el contrato completo antes de firmar y pedí que figuren el plazo, la fecha de pago, la garantía y quién se hace cargo de cada arreglo.\n\nSacá fotos de cada ambiente el día de la entrega. Sirven para acordar en qué estado se recibió la propiedad.\n\nSi algo no queda claro, consultá con un profesional antes de firmar." },
  { id: "n3", titulo: "Cómo preparar tu propiedad para mostrarla", fecha: "2026-12-07", resumen: "Pequeños cambios que ayudan a que se vea mejor.", fotos: ["cocina-3"], texto: "Despejá las mesadas y guardá los objetos personales. Los ambientes se ven más amplios y es más fácil imaginarse viviendo ahí.\n\nAbrí las cortinas, prendé las luces y ventilá antes de cada visita.\n\nResolvé los arreglos chicos: una canilla que gotea o una lámpara quemada llaman más la atención de lo que parece." },
];
const GB = 1024 ** 3, MB = 1024 ** 2;
export const INICIAL = {
  v: 5, total: 20 * GB, favoritos: [], estadoProp: {}, destacadas: ["MH-101", "MH-109", "MH-103", "MH-107"],
  titular: ["Una propiedad.", "Otra perspectiva."],
  solicitudes: [
    { id: "S-0003", cliente: "Cliente Demo", servicio: "Fotografía Simple", propiedad: "Departamento en Recoleta", direccion: "Recoleta, Asunción", fecha: "2027-01-14", franja: "Mañana", estado: 1 },
  ],
  consultas: [], // pedidos de visita, para enviar al ERP cuando se conecte
};
export { GB, MB };
