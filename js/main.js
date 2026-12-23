// =====================================================
// PAVIS Visual Studio - Portafolio de Paula Moreno
// Uso de lo visto en el curso: variables, constantes, arrays, objetos,
// funciones, if/else, switch, for, for-of, for-in.
// =====================================================

// Marcamos que JS está activo (las animaciones de entrada dependen de esto)
document.documentElement.classList.add("js");

// ---------- Referencias al DOM (constantes) ----------
const header = document.getElementById("header");
const burger = document.getElementById("burger");
const nav = document.getElementById("nav");
const enlaces = document.querySelectorAll(".nav__link");
const visor = document.getElementById("visor");
const visorImg = document.getElementById("visorImg");
const visorCerrar = document.getElementById("visorCerrar");

// ---------- Datos: objeto con las secciones del portafolio ----------
const secciones = {
    inicio: "Inicio",
    "quien-soy": "Quién soy",
    habilidades: "Quién soy",   // habilidades pertenece al bloque "Quién soy"
    "im-paula": "Quién soy",
    experiencia: "Quién soy",
    proyectos: "Proyectos",
    packaging: "Proyectos",
    editorial: "Proyectos",
    ilustracion: "Proyectos",
    corporativo: "Proyectos",
    audiovisual: "Proyectos",
    contacto: "Contacto"
};

// ---------- Función: menú hamburguesa ----------
function alternarMenu(forzarCierre) {
    let abierto = burger.getAttribute("aria-expanded") === "true";

    if (forzarCierre === true) {
        abierto = true; // lo tratamos como abierto para cerrarlo
    }

    if (abierto) {
        nav.classList.remove("abierto");
        burger.setAttribute("aria-expanded", "false");
    } else {
        nav.classList.add("abierto");
        burger.setAttribute("aria-expanded", "true");
    }
}

burger.addEventListener("click", function () {
    alternarMenu();
});

// Al hacer clic en un enlace del menú, se cierra (en móvil)
for (const enlace of enlaces) {
    enlace.addEventListener("click", function () {
        alternarMenu(true);
    });
}

// ---------- Función: marcar el enlace activo según la sección visible ----------
function marcarActivo(idSeccion) {
    let grupo = secciones[idSeccion];

    // switch: si la sección no está en el objeto, usamos "Inicio"
    switch (grupo) {
        case undefined:
            grupo = "Inicio";
            break;
        default:
            break;
    }

    for (const enlace of enlaces) {
        if (enlace.textContent.trim() === grupo) {
            enlace.classList.add("activo");
        } else {
            enlace.classList.remove("activo");
        }
    }
}

// Observamos todas las secciones que tienen id
const observadorSecciones = new IntersectionObserver(function (entradas) {
    for (const entrada of entradas) {
        if (entrada.isIntersecting) {
            marcarActivo(entrada.target.dataset.grupoMenu);
        }
    }
}, { rootMargin: "-45% 0px -50% 0px" });

// Cada sección de <main> hereda el grupo de la última sección con id conocido
// (así las secciones sin id, como la lata de BACATÁ, también cuentan).
let ultimoId = "inicio";
for (const seccion of document.querySelectorAll("main > section")) {
    if (seccion.id in secciones) {     // "in" revisa si la clave existe en el objeto
        ultimoId = seccion.id;
    }
    seccion.dataset.grupoMenu = ultimoId;
    observadorSecciones.observe(seccion);
}

// ---------- Animación de entrada al hacer scroll ----------
const elementos = document.querySelectorAll(".reveal");

const observadorReveal = new IntersectionObserver(function (entradas, obs) {
    for (const entrada of entradas) {
        if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            obs.unobserve(entrada.target);
        }
    }
}, { threshold: 0.08 });

for (const el of elementos) {
    observadorReveal.observe(el);
}

// Las franjas empiezan casi sin ancho (recortadas), por eso tienen su propio
// observador con umbral 0: se abren en cuanto asoma cualquier parte.
const observadorFranjas = new IntersectionObserver(function (entradas, obs) {
    for (const entrada of entradas) {
        if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            obs.unobserve(entrada.target);
        }
    }
}, { threshold: 0 });

for (const franja of document.querySelectorAll(".franja")) {
    observadorFranjas.observe(franja);
}

// ---------- Visor de imágenes con galería por categoría ----------
const visorPrev = document.getElementById("visorPrev");
const visorNext = document.getElementById("visorNext");
const visorInfo = document.getElementById("visorInfo");

const nombresGrupos = {
    packaging: "Packaging",
    editorial: "Editorial",
    ilustracion: "Ilustración",
    corporativo: "Corporativo",
    audiovisual: "Audiovisual",
    general: "Paula Moreno"
};

// Arrays donde guardamos las imágenes de cada categoría
const galerias = {};
for (const nombre in nombresGrupos) {
    galerias[nombre] = [];
}

// Recorremos las secciones de <main> en orden: cada categoría empieza
// con su sección de intro (id packaging, editorial, ...) y las imágenes
// que van después pertenecen a ella.
const seccionesMain = document.querySelectorAll("main > section");
let grupoActual = "general";

for (const seccion of seccionesMain) {
    if (seccion.id in galerias) {
        grupoActual = seccion.id;
    } else if (seccion.id === "contacto" || seccion.id === "proyectos") {
        grupoActual = "general";
    }

    const imgs = seccion.querySelectorAll("img:not(.hero__bg):not(.bacata__logo)");
    for (const img of imgs) {
        img.dataset.grupo = grupoActual;
        img.dataset.indice = galerias[grupoActual].length;
        galerias[grupoActual].push(img);
        img.classList.add("zoomable");
        img.tabIndex = 0;
        img.setAttribute("role", "button");
    }
}

let grupoAbierto = "general";
let indiceAbierto = 0;

function mostrarImagen() {
    const lista = galerias[grupoAbierto];
    const img = lista[indiceAbierto];

    visorImg.src = img.src;
    visorImg.alt = img.alt;
    visorInfo.textContent = nombresGrupos[grupoAbierto] + " · " + (indiceAbierto + 1) + " / " + lista.length;

    // Si solo hay una imagen no mostramos las flechas
    const hayVarias = lista.length > 1;
    visorPrev.hidden = !hayVarias;
    visorNext.hidden = !hayVarias;
}

function abrirVisor(img) {
    grupoAbierto = img.dataset.grupo;
    indiceAbierto = Number(img.dataset.indice);
    mostrarImagen();
    visor.hidden = false;
    document.body.style.overflow = "hidden";
    visorCerrar.focus();
}

function cerrarVisor() {
    visor.hidden = true;
    visorImg.src = "";
    document.body.style.overflow = "";
}

function cambiarImagen(paso) {
    const total = galerias[grupoAbierto].length;
    indiceAbierto = (indiceAbierto + paso + total) % total; // da la vuelta al llegar al final
    mostrarImagen();
}

for (const nombre in galerias) {
    for (const img of galerias[nombre]) {
        img.addEventListener("click", function () {
            abrirVisor(img);
        });
        img.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                abrirVisor(img);
            }
        });
    }
}

// Clic en el fondo cierra; clic en la imagen o flechas no
visor.addEventListener("click", function (e) {
    if (e.target === visor) {
        cerrarVisor();
    }
});
visorCerrar.addEventListener("click", cerrarVisor);
visorPrev.addEventListener("click", function () { cambiarImagen(-1); });
visorNext.addEventListener("click", function () { cambiarImagen(1); });
visorImg.addEventListener("click", function () { cambiarImagen(1); });

document.addEventListener("keydown", function (e) {
    if (visor.hidden) {
        return;
    }
    switch (e.key) {
        case "Escape":
            cerrarVisor();
            break;
        case "ArrowLeft":
            cambiarImagen(-1);
            break;
        case "ArrowRight":
            cambiarImagen(1);
            break;
        default:
            break;
    }
});

// Deslizar con el dedo en el celular
let inicioX = 0;
visor.addEventListener("touchstart", function (e) {
    inicioX = e.changedTouches[0].clientX;
}, { passive: true });
visor.addEventListener("touchend", function (e) {
    const diferencia = e.changedTouches[0].clientX - inicioX;
    if (Math.abs(diferencia) > 50) {
        cambiarImagen(diferencia < 0 ? 1 : -1);
    }
}, { passive: true });


// =====================================================
// EXPERIENCIA: animaciones, cursor, tema y progreso
// =====================================================
const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const raiz = document.documentElement;

// ---------- Pantalla de carga ----------
const cargando = document.getElementById("cargando");
let cargaTerminada = false;

function terminarCarga() {
    if (cargaTerminada) {
        return;
    }
    cargaTerminada = true;
    cargando.classList.add("oculto");
    raiz.classList.add("listo");      // arranca la animación de la portada
}

const inicioCarga = Date.now();
function cuandoCargue() {
    const espera = Math.max(0, 900 - (Date.now() - inicioCarga)); // mínimo 0.9 s
    setTimeout(terminarCarga, espera);
}

if (document.readyState === "complete") {
    cuandoCargue();
} else {
    window.addEventListener("load", cuandoCargue);
}
setTimeout(terminarCarga, 5000); // por si alguna imagen tarda demasiado

// ---------- Entradas escalonadas ----------
const gruposEscalonados = [
    ".pills li", ".iconos li", ".tipografias li", ".paleta li",
    ".latas img", ".paginas > img", ".paginas__doble", ".fila img",
    ".corporativo figure", ".dragonfly__mockups img", ".dragonfly__fotos img",
    ".experiencia__tarjeta", ".ingles__fotos img"
];

for (const selector of gruposEscalonados) {
    const hijos = document.querySelectorAll(selector);
    let i = 0;
    for (const hijo of hijos) {
        hijo.classList.add("stg");
        // el contador se reinicia cuando cambia el contenedor
        if (hijo.previousElementSibling === null) {
            i = 0;
        }
        hijo.style.setProperty("--i", i);
        i++;
    }
}

// ---------- Progreso de lectura + parallax ----------
const progreso = document.getElementById("progreso");
const heroBg = document.querySelector(".hero__bg");
const heroMarca = document.querySelector(".hero__marca");
let esperandoFrame = false;

function actualizarScroll() {
    const y = window.scrollY;
    const maximo = document.documentElement.scrollHeight - window.innerHeight;
    const porcentaje = maximo > 0 ? y / maximo : 0;
    progreso.style.setProperty("--p", porcentaje.toFixed(4));

    if (!reducirMovimiento && y < window.innerHeight * 1.5) {
        const desplazamiento = Math.min(y * 0.28, 140);   // no deja ver el borde
        heroBg.style.translate = "0 " + desplazamiento + "px";
        heroMarca.style.translate = "0 " + (y * 0.12) + "px";
    }
    esperandoFrame = false;
}

window.addEventListener("scroll", function () {
    if (!esperandoFrame) {
        esperandoFrame = true;
        requestAnimationFrame(actualizarScroll);
    }
}, { passive: true });
window.addEventListener("resize", actualizarScroll);
actualizarScroll();

// ---------- Modo oscuro ----------
const botonTema = document.getElementById("tema");

function aplicarTema(oscuro) {
    if (oscuro) {
        raiz.dataset.tema = "oscuro";
    } else {
        delete raiz.dataset.tema;
    }
    botonTema.innerHTML = oscuro ? "&#9728;" : "&#9790;";   // sol / luna
    botonTema.setAttribute("aria-pressed", String(oscuro));
    botonTema.setAttribute("aria-label", oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    try {
        localStorage.setItem("tema", oscuro ? "oscuro" : "claro");
    } catch (e) {
        // si el navegador no permite guardar, simplemente no se recuerda
    }
}

aplicarTema(raiz.dataset.tema === "oscuro");
botonTema.addEventListener("click", function () {
    aplicarTema(raiz.dataset.tema !== "oscuro");
});

// ---------- Inclinación 3D de las latas ----------
const latas = document.querySelectorAll(".latas img");

for (const lata of latas) {
    lata.addEventListener("pointermove", function (e) {
        if (reducirMovimiento || e.pointerType === "touch") {
            return;
        }
        const caja = lata.getBoundingClientRect();
        const x = (e.clientX - caja.left) / caja.width - 0.5;
        const y = (e.clientY - caja.top) / caja.height - 0.5;
        lata.style.transform =
            "perspective(700px) rotateY(" + (x * 26) + "deg) rotateX(" + (-y * 14) + "deg) scale(1.06)";
    });
    lata.addEventListener("pointerleave", function () {
        lata.style.transform = "";
    });
}

// ---------- Cursor personalizado (solo con mouse) ----------
const cursor = document.getElementById("cursor");
const cursorTexto = document.getElementById("cursorTexto");
const hayMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!hayMouse) {
    cursor.remove();
} else {
    let objetivoX = -100;
    let objetivoY = -100;
    let actualX = -100;
    let actualY = -100;

    document.addEventListener("pointermove", function (e) {
        objetivoX = e.clientX;
        objetivoY = e.clientY;
        cursor.classList.remove("oculto");

        const sobre = e.target.closest ? e.target.closest("a, button, img.zoomable, .pill") : null;
        if (sobre) {
            cursor.classList.add("grande");
            if (sobre.tagName === "IMG") {
                cursorTexto.textContent = sobre.alt || "Ver";
                cursor.classList.add("con-texto");
            } else {
                cursor.classList.remove("con-texto");
            }
        } else {
            cursor.classList.remove("grande", "con-texto");
        }
    });
    document.documentElement.addEventListener("mouseleave", function () {
        cursor.classList.add("oculto");
    });

    function moverCursor() {
        actualX += (objetivoX - actualX) * 0.22;   // suavizado
        actualY += (objetivoY - actualY) * 0.22;
        cursor.style.transform = "translate(" + actualX + "px, " + actualY + "px)";
        requestAnimationFrame(moverCursor);
    }
    moverCursor();
}


// ---------- Videos ----------
// Los videos pesan varios MB, así que no se descargan hasta que se les da "play".
// Solo la animación corta (5 s) se carga y se repite sola cuando entra en pantalla.
const todosLosVideos = document.querySelectorAll(".audiovisual video");

// Al reproducir uno, se pausan los demás (que no suenen dos a la vez)
for (const video of todosLosVideos) {
    video.addEventListener("play", function () {
        for (const otro of todosLosVideos) {
            if (otro !== video && !otro.muted) {
                otro.pause();
            }
        }
    });
}

const animacion = document.querySelector(".audiovisual__animacion");
if (animacion) {
    if (reducirMovimiento) {
        // Si la persona pidió menos movimiento, no se reproduce sola: queda con controles
        animacion.src = animacion.dataset.src;
        animacion.controls = true;
        animacion.loop = false;
    } else {
        new IntersectionObserver(function (entradas) {
            for (const entrada of entradas) {
                if (entrada.isIntersecting) {
                    if (!animacion.src) {
                        animacion.src = animacion.dataset.src;
                    }
                    animacion.play().catch(function () {
                        // el navegador puede bloquear el autoplay: queda el póster
                    });
                } else {
                    animacion.pause();
                }
            }
        }, { threshold: 0.3 }).observe(animacion);
    }
}
