"use strict";
// Catálogo compartido por Inicio y Portafolio. Las rutas son relativas a fotos/.
// "portada" ordena las destacadas. Sin ese campo, la foto solo sale en la galería.
// La ruta WebP se calcula al final. Solo añade "vista" para indicar una ruta personalizada.
// "web" es una copia ligera para la portada. El visor siempre usa el archivo original.
// "borde" indica una fotografía con perforaciones ya incluidas como las de Foyone.
// También se admiten artista, lugar, fecha y descripcion para la ficha ampliada.
const catalogo = [
  {
    archivo: "abhir_2.jpg",
    titulo: "ABHIR",
    categoria: "Conciertos",
    fecha: "Octubre de 2026",
    alt: "Abhir durante su presentación en vivo.",
    portada: 1
  },
  {
    archivo: "abhir_3.jpg",
    titulo: "ABHIR",
    categoria: "Conciertos",
    fecha: "Octubre de 2026",
    alt: "Abhir durante su presentación en vivo.",
    portada: 14
  },
  {
    archivo: "alizzz_2.jpg",
    aireSuperior: true,
    titulo: "Alizzz",
    categoria: "Conciertos",
    fecha: "Octubre de 2026",
    alt: "Alizzz frente al micrófono, multiplicado entre destellos del escenario.",
    portada: 2
  },
  {
    archivo: "rialg.jpg",
    titulo: "Rial Guawanko",
    categoria: "Conciertos",
    alt: "Rial Guawanko canta con un micrófono de mano en medio del público.",
    portada: 3
  },
  {
    archivo: "lanana.jpg",
    web: "web/lanana.jpg",
    titulo: "Sesiones La Nana",
    categoria: "Conciertos",
    alt: "Unas manos ajustan los controles de un sintetizador junto a un teclado.",
    portada: 4
  },
  {
    archivo: "koko.jpg",
    titulo: "Kokô Cecê",
    categoria: "Conciertos",
    alt: "Kokô Cecê canta frente a un telón con los brazos abiertos.",
    portada: 5
  },
  {
    archivo: "choclock_3.jpg",
    titulo: "Choclock",
    categoria: "Conciertos",
    alt: "Choclock canta al centro del escenario junto a un potente foco a ras de suelo.",
    portada: 6
  },
  {
    archivo: "dano.jpg",
    titulo: "Dano",
    categoria: "Conciertos",
    alt: "Dano, con gorra y gafas, canta a contraluz con una mano levantada.",
    portada: 7
  },
  {
    archivo: "craneo.jpg",
    web: "web/craneo.jpg",
    titulo: "Cráneo",
    categoria: "Conciertos",
    alt: "Cráneo abre los brazos en el escenario entre dos músicos y haces de luz.",
    portada: 8
  },
  {
    archivo: "foyone.jpg",
    borde: true,
    titulo: "Foyone",
    categoria: "Conciertos",
    alt: "Foyone sostiene el micrófono bajo un fondo oscuro en un fotograma con bordes perforados.",
    portada: 9
  },
  {
    archivo: "lndc.jpg",
    titulo: "Las Ninyas del Corro",
    categoria: "Conciertos",
    alt: "Las dos integrantes de Las Ninyas del Corro se abrazan en el escenario.",
    portada: 10
  },
  {
    archivo: "tino_2.jpg",
    titulo: "Tino el Pingüino",
    categoria: "Conciertos",
    alt: "Tino el Pingüino levanta el micrófono por encima del público entre haces de luz.",
    portada: 11
  },
  {
    archivo: "jesseb.jpg",
    titulo: "Jesse Baez",
    categoria: "Foto fija",
    alt: "Dos guitarras entre cables bajo una luz cenital.",
    portada: 12
  },
  {
    archivo: "alizzz_1.jpg",
    titulo: "Alizzz",
    categoria: "Conciertos",
    alt: "Alizzz de perfil, con gafas oscuras y una mano en el micrófono.",
    portada: 13
  },
  {
    archivo: "arusal.jpg",
    titulo: "ARUSAL",
    categoria: "Conciertos",
    alt: "Una cantante sentada frente al micrófono, acompañada por músicos entre proyecciones de colores.",
    portada: 15
  },
  {
    archivo: "aymaria.jpg",
    titulo: "AYMARIA",
    categoria: "Conciertos",
    alt: "Un músico con audífonos toca una guitarra acústica bajo una luz roja.",
    portada: 16
  },
  {
    archivo: "eldv.jpg",
    titulo: "EL DESIERTO DETRAS DE LA VENTANA",
    categoria: "Conciertos",
    alt: "Una banda toca frente a una proyección, con un letrero luminoso de La Nana al pie del escenario.",
    portada: 17
  },
  {
    archivo: "herbolaria.jpg",
    titulo: "HERBOLARIA",
    categoria: "Conciertos",
    alt: "Una percusionista con boina y gafas toca los bongós junto a un bajista bajo luces verdes.",
    portada: 18
  },
  {
    archivo: "pit.jpg",
    titulo: "PIT MORENO",
    categoria: "Conciertos",
    alt: "Una batería y un micrófono sobre el escenario, vistos entre las siluetas del público.",
    portada: 19
  },
  {
    archivo: "pit_2.jpg",
    titulo: "PIT MORENO",
    categoria: "Conciertos",
    alt: "El clavijero de un bajo en primer plano, con el músico desenfocado al fondo.",
    portada: 20
  },
  {
    archivo: "cdo.jpg",
    titulo: "CLUB DE ORQUÍDEAS",
    categoria: "Conciertos",
    alt: "Una banda con voz, guitarras y batería toca frente a una proyección de colores.",
    portada: 21
  },
  {
    archivo: "cdo2.jpg",
    titulo: "CLUB DE ORQUÍDEAS",
    categoria: "Conciertos",
    alt: "Un bajista con gorra y chamarra azul toca junto a un guitarrista, un baterista y un tecladista.",
    portada: 22
  },
  {
    archivo: "pg.jpg",
    titulo: "PERRITOS GENERICOS",
    categoria: "Conciertos",
    alt: "Un grupo sobre un escenario decorado con peluches, instrumentos y un letrero luminoso de La Nana.",
    portada: 23
  }
];

// GitHub Actions crea la lista de archivos disponibles antes de publicar.
// En la copia local se omiten los dos originales que faltan en este ZIP.
const disponibles = globalThis.archivosDelSitio;
const pendientesLocales = ["abhir_2.jpg", "abhir_3.jpg"];
const fotografias = catalogo.filter(({ archivo }) =>
  disponibles ? disponibles.has(archivo) : !pendientesLocales.includes(archivo)
);

for (const foto of fotografias) {
  if (!foto.vista && /\.(jpe?g|png|tiff?)$/i.test(foto.archivo)) {
    foto.vista = "vistas/" + foto.archivo.replace(/\.[^.]+$/, ".webp");
  }
}
