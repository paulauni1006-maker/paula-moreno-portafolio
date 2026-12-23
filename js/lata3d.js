// =====================================================
// Lata BACATÁ en 3D
// Se arma con Three.js: un cilindro con la etiqueta desplegada de la lata
// como textura + tapa y base de aluminio. Se carga solo cuando la sección
// se acerca a la pantalla, para no hacer más lenta la página.
// Si el navegador no soporta 3D, se queda la imagen de respaldo.
// =====================================================

(function () {

const escena = document.getElementById("lata3dEscena");
const ayuda = document.getElementById("lata3dAyuda");
const botonesVistas = document.querySelectorAll(".lata3d__vistas button");
const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Medidas de la lata (el radio es 1, lo demás se calcula con respecto a él)
const RADIO = 1;
const ALTO_ETIQUETA = 3.3;      // la etiqueta mide 2.5:1 y se estira un poco en vertical, como en los mockups

function cargarScript(src) {
    return new Promise(function (resolver, rechazar) {
        const s = document.createElement("script");
        s.src = src;
        s.onload = resolver;
        s.onerror = rechazar;
        document.head.appendChild(s);
    });
}

async function iniciar() {
    const THREE = await import("three");
    const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");

    // ---------- Renderer, escena y cámara ----------
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;   // respeta los colores de la etiqueta

    const mundo = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    mundo.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camara = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camara.position.set(0, 0.6, 9.8);
    camara.lookAt(0, 0, 0);

    const luz = new THREE.DirectionalLight(0xffffff, 1.6);
    luz.position.set(3, 5, 6);
    mundo.add(luz);
    mundo.add(new THREE.AmbientLight(0xffffff, 0.9));

    // ---------- La lata ----------
    const lata = new THREE.Group();     // gira sobre su eje
    const inclinacion = new THREE.Group();  // la inclina un poco para ver la tapa
    inclinacion.rotation.x = 0.17;
    inclinacion.add(lata);
    mundo.add(inclinacion);

    const aluminio = new THREE.MeshStandardMaterial({
        color: 0xdadde2, metalness: 1, roughness: 0.28, side: THREE.DoubleSide
    });

    // Etiqueta (cilindro abierto con la imagen)
    // Si la página se abre con doble clic (file://) el navegador no deja usar la imagen
    // local como textura 3D; en ese caso usamos la copia incrustada.
    let origenEtiqueta = "img/p08_1.png";
    if (location.protocol === "file:") {
        await cargarScript("js/etiqueta-datos.js");
        origenEtiqueta = window.ETIQUETA_BACATA;
    }
    const textura = await new THREE.TextureLoader().loadAsync(origenEtiqueta);
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const cuerpo = new THREE.Mesh(
        new THREE.CylinderGeometry(RADIO, RADIO, ALTO_ETIQUETA, 160, 1, true),
        new THREE.MeshStandardMaterial({ map: textura, metalness: 0.08, roughness: 0.5, envMapIntensity: 0.6 })
    );
    lata.add(cuerpo);

    // Perfil de la tapa y de la base (cada punto es: radio, altura)
    const puntosTapa = [
        [1.0, 0], [0.995, 0.05], [0.95, 0.13], [0.9, 0.2], [0.885, 0.26],
        [0.905, 0.3], [0.895, 0.335], [0.845, 0.335], [0.84, 0.29], [0.8, 0.27], [0, 0.27]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });

    const puntosBase = [
        [1.0, 0], [0.99, -0.05], [0.93, -0.12], [0.88, -0.17], [0.86, -0.2],
        [0.8, -0.17], [0.74, -0.1], [0.5, -0.07], [0, -0.1]
    ].map(function (p) { return new THREE.Vector2(p[0], p[1]); });

    const tapa = new THREE.Mesh(new THREE.LatheGeometry(puntosTapa, 96), aluminio);
    tapa.position.y = ALTO_ETIQUETA / 2;
    const base = new THREE.Mesh(new THREE.LatheGeometry(puntosBase, 96), aluminio);
    base.position.y = -ALTO_ETIQUETA / 2;
    lata.add(tapa, base);

    // Anilla de apertura
    const anilla = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 48), aluminio);
    anilla.scale.set(1, 1, 0.62);
    anilla.position.set(0.17, ALTO_ETIQUETA / 2 + 0.3, 0);
    const remache = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), aluminio);
    remache.position.set(0, ALTO_ETIQUETA / 2 + 0.3, 0);
    lata.add(anilla, remache);

    // Sombra suave en el piso
    const lienzo = document.createElement("canvas");
    lienzo.width = lienzo.height = 128;
    const c2d = lienzo.getContext("2d");
    const grad = c2d.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, "rgba(30,0,50,.55)");
    grad.addColorStop(1, "rgba(30,0,50,0)");
    c2d.fillStyle = grad;
    c2d.fillRect(0, 0, 128, 128);
    const sombra = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 3.4),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzo), transparent: true, depthWrite: false })
    );
    sombra.rotation.x = -Math.PI / 2;
    sombra.position.y = -ALTO_ETIQUETA / 2 - 0.3;
    mundo.add(sombra);

    // ---------- Tamaño ----------
    function ajustarTamano() {
        const ancho = escena.clientWidth;
        const alto = escena.clientHeight;
        renderer.setSize(ancho, alto, false);
        camara.aspect = ancho / alto;
        camara.updateProjectionMatrix();
    }
    new ResizeObserver(ajustarTamano).observe(escena);

    // Quitamos la imagen de respaldo y mostramos el 3D
    const respaldo = escena.querySelector(".lata3d__respaldo");
    if (respaldo) {
        respaldo.remove();
    }
    escena.appendChild(renderer.domElement);
    ajustarTamano();

    // ---------- Giro: arrastrar, inercia, giro automático y botones ----------
    // Un punto de la etiqueta con posición horizontal "u" (0 a 1) queda de frente
    // cuando la rotación vale -2π·u.
    let giro = -Math.PI;      // empieza mostrando el centro (BACATÁ)
    let velocidad = 0;
    let arrastrando = false;
    let ultimoX = 0;
    let ultimoMovimiento = 0;
    let reanudarEn = 0;
    let animacion = null;     // { desde, hasta, inicio, duracion }

    escena.addEventListener("pointerdown", function (e) {
        arrastrando = true;
        animacion = null;
        ultimoX = e.clientX;
        escena.setPointerCapture(e.pointerId);
        escena.classList.add("arrastrando");
    });
    escena.addEventListener("pointermove", function (e) {
        if (!arrastrando) {
            return;
        }
        const dx = e.clientX - ultimoX;
        ultimoX = e.clientX;
        velocidad = Math.max(-0.12, Math.min(0.12, dx * 0.012));   // límite para que no salga disparada
        giro += dx * 0.012;
        ultimoMovimiento = performance.now();
    });
    function soltar() {
        arrastrando = false;
        if (performance.now() - ultimoMovimiento > 90) {
            velocidad = 0;        // si se detuvo antes de soltar, no hay inercia
        }
        reanudarEn = performance.now() + 2500;
        escena.classList.remove("arrastrando");
    }
    escena.addEventListener("pointerup", soltar);
    escena.addEventListener("pointercancel", soltar);

    // Teclado: flechas giran la lata
    escena.tabIndex = 0;
    escena.setAttribute("role", "img");
    escena.setAttribute("aria-label", "Lata BACATÁ en 3D. Usa las flechas izquierda y derecha para girarla.");
    escena.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") {
            velocidad = -0.09;
        } else if (e.key === "ArrowRight") {
            velocidad = 0.09;
        }
        reanudarEn = performance.now() + 2500;
    });

    function girarHacia(u) {
        const meta = -2 * Math.PI * u;
        // elegimos la vuelta más corta
        const destino = meta + 2 * Math.PI * Math.round((giro - meta) / (2 * Math.PI));
        animacion = { desde: giro, hasta: destino, inicio: performance.now(), duracion: 1000 };
        velocidad = 0;
    }
    for (const boton of botonesVistas) {
        boton.addEventListener("click", function () {
            girarHacia(Number(boton.dataset.u));
            reanudarEn = performance.now() + 4000;
        });
    }

    // ---------- Bucle: solo dibuja mientras la lata se ve ----------
    let visible = true;
    new IntersectionObserver(function (entradas) {
        visible = entradas[0].isIntersecting;
    }).observe(escena);

    function suavizar(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function dibujar(ahora) {
        requestAnimationFrame(dibujar);
        if (!visible || document.hidden) {
            return;
        }

        if (animacion) {
            const t = Math.min((ahora - animacion.inicio) / animacion.duracion, 1);
            giro = animacion.desde + (animacion.hasta - animacion.desde) * suavizar(t);
            if (t >= 1) {
                animacion = null;
            }
        } else if (!arrastrando) {
            giro += velocidad;
            velocidad *= 0.93;                       // la inercia se va apagando
            if (!reducirMovimiento && ahora > reanudarEn) {
                giro += 0.004;                       // giro lento cuando nadie la toca
            }
        }

        lata.rotation.y = giro;
        renderer.render(mundo, camara);
    }
    reanudarEn = performance.now() + 1500;
    requestAnimationFrame(dibujar);

    ayuda.textContent = "Arrástrala para girarla o elige una vista";
}

// ---------- Se carga solo cuando se acerca a la pantalla ----------
if (escena) {
    const vigilante = new IntersectionObserver(function (entradas, obs) {
        if (entradas[0].isIntersecting) {
            obs.disconnect();
            iniciar().catch(function (error) {
                console.warn("No se pudo mostrar la lata en 3D, se deja la imagen.", error);
                ayuda.textContent = "";
            });
        }
    }, { rootMargin: "300px" });
    vigilante.observe(escena);
}

})();
