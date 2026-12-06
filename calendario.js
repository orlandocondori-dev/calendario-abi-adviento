
//  Buscar los elementos del HTML que vamos a usar ---
const pantallaBienvenida = document.getElementById("pantalla-bienvenida");
const pantallaCalendario = document.getElementById("pantalla-calendario");
const botonAbrir = document.getElementById("boton-abrir");
const botonCerrar = document.getElementById("boton-cerrar");
const botonDescargar = document.getElementById("boton-descargar");
const tarjetaSorpresa = document.getElementById("tarjeta-sorpresa");
const contenidoSorpresa = document.getElementById("contenido-sorpresa");
const cuadriculaDias = document.getElementById("cuadricula-dias");
const ventanaSorpresa = document.getElementById("ventana-sorpresa");
const contenedorNieve = document.getElementById("nieve");
const musica = document.getElementById("musica-fondo");
const botonMusica = document.getElementById("boton-musica");

// Estos dos botones son del panel de pruebas (pueden no existir)
const botonAbrirTodos = document.getElementById("boton-abrir-todos");
const botonReiniciar = document.getElementById("boton-reiniciar");

// Variables que cambian mientras se usa ---
let diasAbiertos = [];
let modoPrueba = false; // false = cada sobre se abre solo en su fecha

function cargarDiasAbiertos() {
  try {
    diasAbiertos = JSON.parse(localStorage.getItem("diasAbiertos")) || [];
  } catch (error) {
    diasAbiertos = [];
  }
}

function guardarDiasAbiertos() {
  try {
    localStorage.setItem("diasAbiertos", JSON.stringify(diasAbiertos));
  } catch (error) {
    // Si el navegador no deja guardar, todo sigue funcionando
  }
}

//  Nieve ---
function crearNieve() {
  const cantidadCopos = 30;

  for (let i = 0; i < cantidadCopos; i++) {
    const copo = document.createElement("span");
    copo.className = "copo";
    copo.textContent = "❄";
    copo.style.left = Math.random() * 100 + "%";
    copo.style.fontSize = 10 + Math.random() * 16 + "px";
    copo.style.animationDuration = 8 + Math.random() * 10 + "s";
    copo.style.animationDelay = -Math.random() * 15 + "s";
    contenedorNieve.appendChild(copo);
  }
}

// - Música de fondo ---
function actualizarBotonMusica() {
  botonMusica.classList.toggle("pausada", musica.paused);
}

function alternarMusica() {
  if (musica.paused) {
    musica.play().catch(function () {});
  } else {
    musica.pause();
  }
  actualizarBotonMusica();
}

function iniciarMusica() {
  botonMusica.hidden = false;
  // El navegador solo deja sonar la música después de un clic: por eso la iniciamos aquí
  musica.play().then(actualizarBotonMusica).catch(actualizarBotonMusica);
}

// - ¿Ya se puede abrir este día? ---
function diaDisponible(dia) {
  if (modoPrueba) return true;
  const hoy = new Date();
  const fechaDelDia = new Date(ANIO, 11, dia); // el mes 11 es diciembre
  return hoy >= fechaDelDia;
}

// - Dibujar los 12 sobres ---
function dibujarSobres() {
  cuadriculaDias.innerHTML = ""; // limpiamos antes de dibujar

  sorpresas.forEach(function (sorpresa) {
    const sobre = document.createElement("button");
    sobre.className = "sobre";
    sobre.innerHTML = '<span class="sello">' + sorpresa.dia + "</span>";

    if (!diaDisponible(sorpresa.dia)) {
      sobre.classList.add("bloqueado");
    }

    if (diasAbiertos.includes(sorpresa.dia)) {
      marcarComoAbierto(sobre, sorpresa);
    }

    sobre.addEventListener("click", function () {
      abrirSobre(sobre, sorpresa);
    });

    cuadriculaDias.appendChild(sobre);
  });
}

function marcarComoAbierto(sobre, sorpresa) {
  sobre.classList.add("abierto");
  sobre.innerHTML = '<span class="sello">' + sorpresa.icono + "</span>";
}

// - La ventana que se muestra al tocar un sobre ---
let sorpresaActual = null;

// Arma el HTML según el tipo de sobre
function construirContenido(s) {
  const fecha = '<p class="sorpresa-fecha">' + s.dia + " de diciembre</p>";

  if (s.tipo === "carta") {
    const adorno = s.especial ? '<p class="carta-adorno">🎄 ❄ 🎄</p>' : "";
    return adorno + fecha + '<h3 class="sorpresa-titulo">' + s.titulo + "</h3>" +
      '<p class="carta-texto">' + s.texto + "</p>" +
      '<p class="carta-firma">' + s.firma + "</p>" + adorno;
  }

  if (s.tipo === "vale") {
    return fecha + '<div class="vale"><p class="vale-icono">' + s.icono + "</p>" +
      '<p class="vale-palabra">Vale por</p>' +
      '<h3 class="vale-titulo">' + s.titulo + "</h3>" +
      '<p class="vale-detalle">' + s.detalle + "</p>" +
      '<p class="vale-condicion">Válido cuando tú quieras · Con amor, tu hija</p></div>';
  }

  if (s.tipo === "razones") {
    const items = s.razones.map(function (r) { return "<li>" + r + "</li>"; }).join("");
    return fecha + '<h3 class="sorpresa-titulo">' + s.titulo + "</h3>" +
      '<ol class="lista-razones">' + items + "</ol>";
  }

  // Álbum y collage llevan fotos. Si la foto no existe se ve el emoji.
  const fotos = s.fotos.map(function (ruta, i) {
    const marco = '<div class="foto">' + s.emojis[i] + '<img src="' + ruta + '" alt="" onerror="this.remove()"></div>';
    if (s.tipo === "album") return "<figure>" + marco + "<figcaption>" + s.pies[i] + "</figcaption></figure>";
    return marco;
  }).join("");
  return fecha + '<h3 class="sorpresa-titulo">' + s.titulo + "</h3>" +
    '<div class="' + s.tipo + '">' + fotos + "</div>";
}

function mostrarVentana(contenidoHtml, sorpresa) {
  tarjetaSorpresa.className = "tarjeta-sorpresa" + (sorpresa && sorpresa.especial ? " especial" : "");
  contenidoSorpresa.innerHTML = contenidoHtml;
  sorpresaActual = sorpresa;

  const descargable = sorpresa && ["vale", "album", "collage"].includes(sorpresa.tipo);
  botonDescargar.hidden = !descargable;
  if (descargable) {
    const nombres = { vale: "vale", album: "álbum", collage: "collage" };
    botonDescargar.textContent = "Descargar " + nombres[sorpresa.tipo];
  }

  ventanaSorpresa.hidden = false;
  botonCerrar.focus();
}

function abrirSobre(sobre, sorpresa) {
  if (!diaDisponible(sorpresa.dia)) {
    mostrarVentana(
      '<p class="sorpresa-icono">🔒</p><h3 class="sorpresa-titulo">Todavía no</h3>' +
      "<p>Este sobre se abrirá el " + sorpresa.dia + " de diciembre. ¡Ten paciencia!</p>",
      null
    );
    return;
  }

  mostrarVentana(construirContenido(sorpresa), sorpresa);

  if (!diasAbiertos.includes(sorpresa.dia)) {
    diasAbiertos.push(sorpresa.dia);
    guardarDiasAbiertos();
  }
  marcarComoAbierto(sobre, sorpresa);
}

function cerrarVentana() {
  ventanaSorpresa.hidden = true;
}

//  Descargar: dibujamos la imagen en un lienzo (canvas) y la guardamos ---
function cargarImagen(ruta) {
  return new Promise(function (resolver) {
    const imagen = new Image();
    imagen.onload = function () { resolver(imagen); };
    imagen.onerror = function () { resolver(null); }; // si no existe, usamos el emoji
    imagen.src = ruta;
  });
}

// Escribe un texto largo en varias líneas, centrado
function escribirParrafo(ctx, texto, x, y, anchoMaximo, altoLinea) {
  let linea = "";
  texto.split(" ").forEach(function (palabra) {
    const prueba = linea + palabra + " ";
    if (ctx.measureText(prueba).width > anchoMaximo && linea !== "") {
      ctx.fillText(linea.trim(), x, y);
      linea = palabra + " ";
      y += altoLinea;
    } else {
      linea = prueba;
    }
  });
  ctx.fillText(linea.trim(), x, y);
}

async function crearImagenVale(s) {
  await document.fonts.load('70px "Great Vibes"');
  await document.fonts.load('600 40px Lora');
  const lienzo = document.createElement("canvas");
  lienzo.width = 1000; lienzo.height = 600;
  const ctx = lienzo.getContext("2d");
  ctx.textAlign = "center";

  const fondo = ctx.createLinearGradient(0, 0, 0, 600);
  fondo.addColorStop(0, "#a3162f"); fondo.addColorStop(1, "#6b0f21");
  ctx.fillStyle = fondo; ctx.fillRect(0, 0, 1000, 600);

  ctx.strokeStyle = "#e0b04f";
  ctx.lineWidth = 6; ctx.strokeRect(30, 30, 940, 540);
  ctx.lineWidth = 2; ctx.strokeRect(48, 48, 904, 504);

  ctx.font = "70px serif"; ctx.fillText(s.icono, 500, 150);
  ctx.fillStyle = "#fff3e8"; ctx.font = '80px "Great Vibes", cursive'; ctx.fillText("Vale por", 500, 250);
  ctx.fillStyle = "#e0b04f"; ctx.font = '600 46px Lora, serif'; ctx.fillText(s.titulo, 500, 330);
  ctx.fillStyle = "#fff3e8"; ctx.font = "28px Lora, serif";
  escribirParrafo(ctx, s.detalle, 500, 395, 740, 40);
  ctx.font = "22px Lora, serif"; ctx.globalAlpha = 0.85;
  ctx.fillText("Válido cuando tú quieras · Con amor, tu hija", 500, 525);
  return lienzo;
}

function dibujarFoto(ctx, imagen, emoji, x, y, ancho, alto) {
  ctx.fillStyle = "#fff"; ctx.fillRect(x - 8, y - 8, ancho + 16, alto + 16);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, ancho, alto); ctx.clip();
  if (imagen) {
    const escala = Math.max(ancho / imagen.width, alto / imagen.height);
    const w = imagen.width * escala, h = imagen.height * escala;
    ctx.drawImage(imagen, x + (ancho - w) / 2, y + (alto - h) / 2, w, h);
  } else {
    ctx.fillStyle = "#f1d8c8"; ctx.fillRect(x, y, ancho, alto);
    ctx.fillStyle = "#a3162f"; ctx.font = "80px serif"; ctx.textAlign = "center";
    ctx.fillText(emoji, x + ancho / 2, y + alto / 2 + 28);
  }
  ctx.restore();
}

async function crearImagenFotos(s) {
  await document.fonts.load('70px "Great Vibes"');
  const imagenes = await Promise.all(s.fotos.map(cargarImagen));
  const esAlbum = s.tipo === "album";
  const lienzo = document.createElement("canvas");
  lienzo.width = 1000; lienzo.height = esAlbum ? 700 : 900;
  const ctx = lienzo.getContext("2d");

  ctx.fillStyle = "#fff3e8"; ctx.fillRect(0, 0, 1000, lienzo.height);
  ctx.strokeStyle = "#a3162f"; ctx.lineWidth = 14; ctx.strokeRect(7, 7, 986, lienzo.height - 14);
  ctx.fillStyle = "#a3162f"; ctx.textAlign = "center"; ctx.font = '70px "Great Vibes", cursive';
  ctx.fillText(s.titulo, 500, 100);

  if (esAlbum) {
    imagenes.forEach(function (img, i) { dibujarFoto(ctx, img, s.emojis[i], 70 + i * 450, 160, 400, 400); });
    ctx.fillStyle = "#4a0b17"; ctx.font = "24px Lora, serif";
    s.pies.forEach(function (pie, i) { ctx.fillText(pie, 270 + i * 450, 620); });
  } else {
    imagenes.forEach(function (img, i) {
      dibujarFoto(ctx, img, s.emojis[i], 70 + (i % 3) * 300, 170 + Math.floor(i / 3) * 340, 260, 300);
    });
  }
  return lienzo;
}

async function descargarSorpresa() {
  const s = sorpresaActual;
  if (!s) return;
  const lienzo = s.tipo === "vale" ? await crearImagenVale(s) : await crearImagenFotos(s);

  try {
    lienzo.toBlob(function (archivo) {
      const enlace = document.createElement("a");
      enlace.href = URL.createObjectURL(archivo);
      enlace.download = s.tipo + "-dia-" + s.dia + ".png";
      enlace.click();
    }, "image/png");
  } catch (error) {
    alert("Para descargar las fotos abre el calendario con Live Server o súbelo a internet.");
  }
}

// --- 8. Botones del panel de pruebas ---
function abrirTodos() {
  modoPrueba = true;
  dibujarSobres();
}

function reiniciar() {
  modoPrueba = false;
  diasAbiertos = [];
  guardarDiasAbiertos();
  dibujarSobres();
}

//  Pasar de la bienvenida al calendario ---
function mostrarCalendario() {
  pantallaBienvenida.classList.remove("activa");
  pantallaCalendario.classList.add("activa");
  window.scrollTo(0, 0);
  iniciarMusica();
}

//  Eventos: qué pasa cuando se hace clic ---
botonAbrir.addEventListener("click", mostrarCalendario);
botonCerrar.addEventListener("click", cerrarVentana);
botonDescargar.addEventListener("click", descargarSorpresa);
botonMusica.addEventListener("click", alternarMusica);

ventanaSorpresa.addEventListener("click", function (evento) {
  if (evento.target === ventanaSorpresa) cerrarVentana();
});

document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") cerrarVentana();
});

// Si borraste el panel de pruebas, estos botones no existen y no pasa nada
if (botonAbrirTodos) botonAbrirTodos.addEventListener("click", abrirTodos);
if (botonReiniciar) botonReiniciar.addEventListener("click", reiniciar);

//  Arrancar todo ---
cargarDiasAbiertos();
crearNieve();
dibujarSobres();

