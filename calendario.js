// ===== CALENDARIO DE ADVIENTO: lógica =====

// --- 1. Buscar los elementos del HTML que vamos a usar ---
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

// --- 2. Variables que cambian mientras se usa ---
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

// --- 3. Nieve ---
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

// --- 4. Música de fondo ---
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

// PARA MODO PRUEBA ABRIR TODOS LOS SOBRES

function diaDisponible(dia) {
    if(modoPrueba) return true;
    const hoy = new Date();
    const fechaDelDia = new Date(ANIO, 11, dia);

    return hoy >= fechaDelDia;
}

function dibujarSobres() {
    cuadriculaDias.innerHTML = "";  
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
// ventana que se muestra al tocar un sobre
let sorpresaActual = null;

// armar el html segun el tipo de sobre

function cosntruirContenido(s) {
    const fecha = '<p class="sorpresa-fecha">' + s.dia + "de diciembre</p>";

    if (s.tipo === "carta") {
        const adorno = s.especial ? '<p class="carta-adorno">🌲 ❄️ 🌲</p>': "";
        return adorno + fecha + '<h3 class="sorpresa-titulo">' + s.titulo + "</h3>" +
        '<p class="carta-texto">' + s.texto + "</p>" + 
        '<p class="carta-firma">' + s.firma + "</p>" + adorno;
    }

    if (s.tipo === "vale") {
        return fecha + '<div class="vale"><p class="vale-icono">' + s.icono + "</p>" +
        '<p class="vale-palabra">Vale por</p>' +
        '<h3 class="vale-titulo">' + s.titulo + "</h3>" +
        '<p class="vale-detalle">' + s.detalle + "</p>" + 
        '<p class="vale-condicion"> Valido cuando tu quieras * Con amor, tu hija</p></div>';
    } 
    if (s.tipo === "razones") {
        const items = s.razones.map(function (r) { return "<li>" + r + "</li>"; }).join("");
        return fecha + '<h3 class="sorpresa-titulo">' + s.titulo + "</h3>" + 
        '<ol class="lista-razones">' + items + "</ol>";
    }

// ALBUN y collage llevan fotos si la foto no esxite
const fotos = s.fotos.map(function (ruta, i) {
  const marco = '<div class="foto">' + s.emojis[i] + '<img src="' + ruta +'" alt="" onerror="this.remove()"></div>';
  if (s.tipo === "album") return "<figure>" + marco + "<figcaption>" + s.pies[i] + "</figcaption></figure>";
  return marco;
}).join("");
return fecha + '<h3 class="sorpresa-titulo">' + s.titulo + "</h3>" + '<div class="' + s.tipo + '">' + fotos + "</div>";
}

function mostrarVentana(contenidoHtml, sorpresa) {
  tarjetaSorpresa.className = "tarjeta-sorpresa" +  (sorpresa && sorpresa.especial ? " especial": "");
  contenidoSorpresa.innerHTML = contenidoHtml;
  sorpresaActual = sorpresa;

  const descargable =sorpresa && ["vale", "album", "collage"].includes(sorpresa.tipo);
  botonDescargar.hidden = !descargable;
  if (descargable) {
    const nombre = { vele: "vale", album: "album", collage: "collage" };
    botonDescargar.textContent = "Descargar " + nombres[sorpresa.tipo];
  }
  ventanaSorpresa.hidden = false;
  botonCerrar.focus();
}

function abrirSobre(sobre, sorpresa) {
  if (!diaDisponible(sorpresa.dia)) {
    mostrarVentana( '<p class="sorpresa-icono">🔒</p><h3 class="sorpresa-titulo">Todavia no</h3>' + "<p>Este sobre se abrira el " + sorpresa.dia + " de diciembre. Ten paciencia..</p>", null );
    return;
  }
  mostrarVentana(cosntruirContenido(sorpresa), sorpresa);
  if (!diasAbiertos.push(sorpresa.dia)) {
    diasAbiertos.push(sorpresa.dia);
    guardarDiasAbiertos();
  }
  marcarComoAbierto(sobre, sorpresa);
}
function cerrarVentana() {
  ventanaSorpresa.hidden = true;
}

// descargar dibujamos la iagen en un lienzo
function cargarImagen(ruta) {
  return new Promise(function (resolver) {
    const imagen = new Image();
    imagen.onload = function () { resolver(imagen);

    };
    imagen.onerror = function () { resolver(null);

    }; // si no exitse usamos el emoji
    imagen.src = ruta;
  });
}