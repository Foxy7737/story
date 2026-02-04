let carrito = [];
let pasoActual = 0;
let descuento = 0;

let stats = {
    itemsAñadidos: 0,
    portalModeUsos: 0,
    cuponesUsados: 0,
    jerryFailUsado: false,
    juegosGanados: 0,
    labUsos: 0
};

let misiones = [
    {
        id: "m1",
        nombre: "Fan de las figuras",
        desc: "Añade 3 veces 'Story Lord' al carrito.",
        progreso: 0,
        objetivo: 3,
        cumplida: false
    },
    {
        id: "m2",
        nombre: "Devoto del Portal Mode",
        desc: "Activa Portal Mode 3 veces.",
        progreso: 0,
        objetivo: 3,
        cumplida: false
    },
    {
        id: "m3",
        nombre: "Jugador del multiverso",
        desc: "Gana el minijuego 1 vez.",
        progreso: 0,
        objetivo: 1,
        cumplida: false
    }
];

// inventario RPG
let inventario = [];

// historia por capítulos
let capitulos = [
    {
        id: 1,
        titulo: "Capítulo 1: El Story Train llega a tu universo",
        texto: "El Story Train aparece en el cielo de tu realidad. Nadie entiende por qué, pero tú decides comprar.",
        desbloqueado: false
    },
    {
        id: 2,
        titulo: "Capítulo 2: El reto del Story Lord",
        texto: "El Story Lord observa tus compras y decide ponerte a prueba. No está impresionado… todavía.",
        desbloqueado: false
    },
    {
        id: 3,
        titulo: "Capítulo 3: Rick rompe la trama",
        texto: "Rick entra en escena, hackea el Story Train y convierte la tienda en un experimento narrativo.",
        desbloqueado: false
    },
    {
        id: 4,
        titulo: "Final no canónico",
        texto: "Has completado suficientes logros y misiones como para que esta historia no tenga sentido… y eso la hace perfecta.",
        desbloqueado: false
    }
];

function guardarStats() {
    localStorage.setItem("storyTrainStats", JSON.stringify(stats));
}

function cargarStats() {
    const data = localStorage.getItem("storyTrainStats");
    if (data) stats = JSON.parse(data);
}

function narrar(evento) {
    const narrador = document.getElementById("narrador");
    if (!narrador) return;

    const frases = {
        "ADD_ITEM": [
            "El viajero añade otro objeto al vagón del consumo compulsivo.",
            "El carrito cruje bajo el peso de decisiones cuestionables.",
            "En algún universo, esta compra tiene sentido. No en este."
        ],
        "APPLY_COUPON": [
            "Un cupón interdimensional altera las leyes de la economía.",
            "El Consejo de Ricks debate si aprobar ese descuento.",
            "La realidad se distorsiona ligeramente al aplicar el cupón."
        ],
        "START_GAME": [
            "El viajero entra en la arena de los Meeseeks.",
            "Los Meeseeks se preparan para ser cazados… otra vez.",
            "El Story Train reduce la velocidad para ver el espectáculo."
        ],
        "LAB_USE": [
            "Rick enciende el laboratorio sin leer el manual.",
            "Un producto entra al laboratorio. Lo que salga ya no será igual.",
            "La ciencia grita, la lógica huye, el producto muta."
        ],
        "CHECKOUT": [
            "El viajero se acerca al final de su arco de consumo.",
            "El Story Train se prepara para registrar otra compra no canónica.",
            "En la caja, el Story Lord afila sus juicios."
        ],
        "DEFAULT": [
            "El Story Train sigue su curso entre decisiones dudosas.",
            "En algún vagón, alguien se arrepiente de una compra pasada.",
            "La narración continúa, te guste o no."
        ]
    };

    const lista = frases[evento] || frases["DEFAULT"];
    const texto = lista[Math.floor(Math.random() * lista.length)];
    narrador.innerText = texto;
}

// RENDER CARRITO
function renderCarrito() {
    const div = document.getElementById("carrito");
    const totalDiv = document.getElementById("total");
    const labSelect = document.getElementById("labSelect");

    if (!div || !totalDiv) return;

    if (carrito.length === 0) {
        div.innerHTML = "Tu carrito está vacío… por ahora.";
        totalDiv.innerText = "Total: 0,00 €";
        if (labSelect) {
            labSelect.innerHTML = '<option value="">Selecciona un producto</option>';
        }
        renderLogros();
        renderMisiones();
        actualizarHistoria();
        renderInventario();
        return;
    }

    let html = "<ul>";
    let total = 0;

    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        html += `
            <li>
                ${item.nombre} — ${item.cantidad} ud — ${subtotal.toFixed(2)} €
                <button onclick="cambiarCantidad('${item.nombre}',1)">+</button>
                <button onclick="cambiarCantidad('${item.nombre}',-1)">-</button>
            </li>
        `;
    });

    html += "</ul>";
    div.innerHTML = html;

    const totalConDescuento = total * (1 - descuento);
    totalDiv.innerText = "Total: " + totalConDescuento.toFixed(2) + " €";

    if (labSelect) {
        labSelect.innerHTML = '<option value="">Selecciona un producto</option>';
        carrito.forEach(item => {
            const opt = document.createElement("option");
            opt.value = item.nombre;
            opt.textContent = `${item.nombre} (${item.cantidad})`;
            labSelect.appendChild(opt);
        });
    }

    renderLogros();
    renderMisiones();
    actualizarHistoria();
    renderInventario();
}

function cambiarCantidad(nombre, delta) {
    const item = carrito.find(p => p.nombre === nombre);
    if (!item) return;
    item.cantidad += delta;
    if (item.cantidad <= 0) {
        carrito = carrito.filter(p => p.nombre !== nombre);
    }
    renderCarrito();
}

function npcComentario(producto) {
    const frases = {
        "Story Train": "¿De verdad crees que puedes manejar ese tren? Patético.",
        "Story Lord": "Comprar mi figura… al menos tienes buen gusto.",
        "Camiseta No Canon": "Esa camiseta te queda mejor que tu arco narrativo.",
        "Taza Story Train": "Perfecta para llorar tus decisiones.",
        "default": "Tus compras son tan caóticas como tu vida."
    };
    const npcText = document.getElementById("npcText");
    if (!npcText) return;
    npcText.innerText = frases[producto] || frases["default"];
}

function animarTren() {
    const train = document.getElementById("cartTrain");
    if (!train) return;
    train.classList.remove("run-train");
    void train.offsetWidth;
    train.classList.add("run-train");
}

function agregarCarrito(nombre, precio) {
    npcComentario(nombre);
    narrar("ADD_ITEM");

    const item = carrito.find(p => p.nombre === nombre);
    if (item) item.cantidad++;
    else carrito.push({ nombre, precio, cantidad: 1 });

    stats.itemsAñadidos++;
    animarTren();
    guardarStats();

    if (nombre === "Story Lord") {
        const m = misiones.find(x => x.id === "m1");
        if (m && !m.cumplida) {
            m.progreso++;
            if (m.progreso >= m.objetivo) m.cumplida = true;
        }
    }

    renderCarrito();
}

function filtrarCategoria(cat) {
    document.querySelectorAll(".producto").forEach(p => {
        const c = p.getAttribute("data-categoria");
        p.style.display = (cat === "todos" || c === cat) ? "block" : "none";
    });
}

function togglePortalMode() {
    document.body.classList.toggle("portal-mode");
    stats.portalModeUsos++;
    guardarStats();

    const m2 = misiones.find(x => x.id === "m2");
    if (m2 && !m2.cumplida) {
        m2.progreso++;
        if (m2.progreso >= m2.objetivo) m2.cumplida = true;
    }

    renderLogros();
    renderMisiones();
    actualizarHistoria();
}

const pasos = [
    "Paso 1: Confirmando que no eres un Jerry…",
    "Paso 2: Consultando al Consejo de Ricks…",
    "Paso 3: Verificando que tu universo no está destruido…",
    "Paso 4: Procesando pago en la Dimensión C‑137…",
    "Paso 5: Compra completada (no es canon)."
];

function abrirCheckout() {
    if (carrito.length === 0) {
        alert("Tu carrito está vacío, viajero del multiverso.");
        return;
    }
    narrar("CHECKOUT");
    pasoActual = 0;
    document.getElementById("paso").innerText = pasos[0];
    document.getElementById("checkout").style.display = "flex";
}

function transferirCarritoAInventario() {
    carrito.forEach(item => {
        const existente = inventario.find(i => i.nombre === item.nombre);
        if (existente) {
            existente.cantidad += item.cantidad;
        } else {
            inventario.push({
                nombre: item.nombre,
                cantidad: item.cantidad,
                tipo: inferirTipo(item.nombre)
            });
        }
    });
    renderInventario();
}

function inferirTipo(nombre) {
    if (nombre.includes("Camiseta")) return "equipo";
    if (nombre.includes("Taza")) return "consumible";
    if (nombre.includes("Story Lord")) return "invocable";
    if (nombre.includes("Story Train")) return "vehiculo";
    return "objeto";
}

function siguientePaso() {
    const box = document.querySelector(".checkout-box");
    if (box) {
        box.classList.add("glitch");
        setTimeout(() => box.classList.remove("glitch"), 250);
    }

    pasoActual++;
    if (pasoActual >= pasos.length) {
        document.getElementById("paso").innerText = "¡Gracias por comprar en el Story Train!";
        transferirCarritoAInventario();
        carrito = [];
        renderCarrito();
        actualizarHistoria();
        return;
    }
    document.getElementById("paso").innerText = pasos[pasoActual];
}

function cerrarCheckout() {
    document.getElementById("checkout").style.display = "none";
}

function aplicarCupon() {
    const input = document.getElementById("cuponInput");
    const mensaje = document.getElementById("cuponMensaje");
    if (!input || !mensaje) return;

    const cupon = input.value.trim().toUpperCase();
    const cupones = {
        "C137": 0.10,
        "RICKMODE": 0.20,
        "PORTAL50": 0.50,
        "JERRYFAIL": -0.20,
        "MULTI100": 1.00
    };

    if (cupones[cupon] !== undefined) {
        descuento = cupones[cupon];
        stats.cuponesUsados++;
        if (cupon === "JERRYFAIL") stats.jerryFailUsado = true;

        if (descuento > 0 && descuento < 1) {
            mensaje.innerText = `Cupón aplicado: ${descuento * 100}% de descuento.`;
        } else if (descuento === 1) {
            mensaje.innerText = "Cupón MULTI100: esta compra es gratis… pero no canónica.";
        } else {
            mensaje.innerText = "Jerry ha intervenido… tu precio ha subido un 20%.";
        }

        narrar("APPLY_COUPON");
    } else {
        mensaje.innerText = "Ese cupón no existe en este universo.";
        descuento = 0;
    }

    guardarStats();
    renderCarrito();
}

// MINIJUEGO
let juegoActivo = false;
let score = 0;
let tiempoRestante = 0;
let juegoInterval = null;
let meeseeksTimeout = null;

function iniciarMinijuego() {
    if (juegoActivo) return;
    juegoActivo = true;
    score = 0;
    tiempoRestante = 20;
    narrar("START_GAME");
    actualizarMinijuegoUI();

    const area = document.getElementById("minijuegoArea");
    area.innerHTML = "";

    juegoInterval = setInterval(() => {
        tiempoRestante--;
        actualizarMinijuegoUI();
        if (tiempoRestante <= 0) {
            terminarMinijuego();
        }
    }, 1000);

    spawnMeeseeks();
}

function actualizarMinijuegoUI() {
    document.getElementById("score").innerText = score;
    document.getElementById("time").innerText = tiempoRestante;
}

function spawnMeeseeks() {
    if (!juegoActivo) return;
    const area = document.getElementById("minijuegoArea");
    area.innerHTML = "";

    const m = document.createElement("div");
    m.className = "meeseeks";
    m.innerText = "Meeseeks!";
    const w = area.clientWidth - 80;
    const h = area.clientHeight - 30;
    m.style.left = Math.random() * w + "px";
    m.style.top = Math.random() * h + "px";

    m.onclick = () => {
        score++;
        actualizarMinijuegoUI();
        spawnMeeseeks();
    };

    area.appendChild(m);

    meeseeksTimeout = setTimeout(() => {
        spawnMeeseeks();
    }, 800);
}

function terminarMinijuego() {
    juegoActivo = false;
    clearInterval(juegoInterval);
    clearTimeout(meeseeksTimeout);
    document.getElementById("minijuegoArea").innerHTML = "";

    if (score >= 10) {
        alert("Has cazado suficientes Meeseeks. ¡Victoria interdimensional!");
        stats.juegosGanados++;

        const m3 = misiones.find(x => x.id === "m3");
        if (m3 && !m3.cumplida) {
            m3.progreso = m3.objetivo;
            m3.cumplida = true;
        }
    } else {
        alert("Has fallado. Los Meeseeks están decepcionados.");
    }

    guardarStats();
    renderLogros();
    renderMisiones();
    actualizarHistoria();
}

// LABORATORIO
function mejorarProducto() {
    const select = document.getElementById("labSelect");
    const res = document.getElementById("labResultado");
    if (!select || !res) return;

    const nombre = select.value;
    if (!nombre) {
        res.innerText = "Rick: ¿Quieres que mejore el aire o qué?";
        return;
    }

    const mutaciones = {
        "Story Train": [
            "Ahora el Story Train tiene IA y te juzga cada vez que subes.",
            "El tren puede viajar en el tiempo, pero solo 3 segundos hacia atrás."
        ],
        "Story Lord": [
            "El Story Lord ahora viene con monólogo dramático incluido.",
            "Su capa es 200% más épica. Científicamente comprobado."
        ],
        "Camiseta No Canon": [
            "La camiseta brilla cuando haces decisiones estúpidas.",
            "Ahora la camiseta cambia de frase cada vez que rompes la cuarta pared."
        ],
        "Taza Story Train": [
            "La taza grita cada vez que el café se enfría.",
            "La taza se rellena sola… pero solo con agua del multiverso."
        ],
        "default": [
            "El producto ahora es 37% más caótico.",
            "Rick le ha añadido radiación narrativa. No preguntes."
        ]
    };

    const lista = mutaciones[nombre] || mutaciones["default"];
    const texto = lista[Math.floor(Math.random() * lista.length)];
    res.innerText = "Rick: " + texto;

    stats.labUsos++;
    guardarStats();
    narrar("LAB_USE");
    renderLogros();
    renderMisiones();
    actualizarHistoria();
}

// LOGROS
function renderLogros() {
    const div = document.getElementById("logros");
    if (!div) return;

    const logros = [
        {
            nombre: "Comprador compulsivo del multiverso",
            desc: "Añade 10 productos al carrito.",
            cumplido: stats.itemsAñadidos >= 10
        },
        {
            nombre: "Portal Mode Enjoyer",
            desc: "Activa Portal Mode 5 veces.",
            cumplido: stats.portalModeUsos >= 5
        },
        {
            nombre: "Cupón Maestro",
            desc: "Usa 3 cupones distintos.",
            cumplido: stats.cuponesUsados >= 3
        },
        {
            nombre: "Jerry Fail",
            desc: "Activa el cupón JERRYFAIL.",
            cumplido: stats.jerryFailUsado
        },
        {
            nombre: "Cazador de Meeseeks",
            desc: "Gana el minijuego al menos una vez.",
            cumplido: stats.juegosGanados >= 1
        },
        {
            nombre: "Cliente de laboratorio",
            desc: "Usa el laboratorio de Rick 3 veces.",
            cumplido: stats.labUsos >= 3
        }
    ];

    let html = "<ul>";
    logros.forEach(l => {
        html += `<li class="${l.cumplido ? "" : "logro-bloqueado"}">
            <strong>${l.nombre}</strong> — ${l.desc}
        </li>`;
    });
    html += "</ul>";

    div.innerHTML = html;
}

// MISIONES
function renderMisiones() {
    const div = document.getElementById("misiones");
    if (!div) return;

    let html = "<ul>";
    misiones.forEach(m => {
        html += `<li class="${m.cumplida ? "" : "logro-bloqueado"}">
            <strong>${m.nombre}</strong> — ${m.desc}
            <br>Progreso: ${m.progreso}/${m.objetivo}
        </li>`;
    });
    html += "</ul>";
    div.innerHTML = html;
}

// HISTORIA PRINCIPAL
function actualizarHistoria() {
    const box = document.getElementById("historiaBox");
    if (!box) return;

    // condiciones de desbloqueo
    capitulos[0].desbloqueado = stats.itemsAñadidos >= 1;
    capitulos[1].desbloqueado = stats.itemsAñadidos >= 3 || stats.juegosGanados >= 1;
    capitulos[2].desbloqueado = stats.labUsos >= 1;
    const todosLogros = (
        stats.itemsAñadidos >= 10 &&
        stats.portalModeUsos >= 5 &&
        stats.cuponesUsados >= 3 &&
        stats.jerryFailUsado &&
        stats.juegosGanados >= 1 &&
        stats.labUsos >= 3
    );
    const todasMisiones = misiones.every(m => m.cumplida);
    capitulos[3].desbloqueado = todosLogros && todasMisiones;

    const visibles = capitulos.filter(c => c.desbloqueado);
    if (visibles.length === 0) {
        box.innerHTML = "La historia aún no ha comenzado. Empieza a interactuar con el Story Train.";
        return;
    }

    let html = "";
    visibles.forEach(c => {
        html += `<h4>${c.titulo}</h4><p>${c.texto}</p>`;
    });
    box.innerHTML = html;
}

// INVENTARIO
function renderInventario() {
    const div = document.getElementById("inventario");
    if (!div) return;

    if (inventario.length === 0) {
        div.innerHTML = "<p>No posees ningún objeto interdimensional… todavía.</p>";
        return;
    }

    let html = "";
    inventario.forEach(item => {
        html += `
        <div class="inventario-item">
            <h4>${item.nombre}</h4>
            <p>Cantidad: ${item.cantidad}</p>
            <p>Tipo: ${item.tipo}</p>
            <div class="inv-actions">
                ${item.tipo === "equipo" ? `<div class="button small" onclick="equiparObjeto('${item.nombre}')">Equipar</div>` : ""}
                ${item.tipo === "consumible" ? `<div class="button small" onclick="usarObjeto('${item.nombre}')">Usar</div>` : ""}
                ${item.tipo === "invocable" ? `<div class="button small" onclick="invocarObjeto('${item.nombre}')">Invocar</div>` : ""}
            </div>
        </div>`;
    });

    div.innerHTML = html;
}

function equiparObjeto(nombre) {
    alert(`Has equipado ${nombre}. Tu aura no canónica aumenta.`);
    narrar("DEFAULT");
}

function usarObjeto(nombre) {
    const obj = inventario.find(i => i.nombre === nombre);
    if (!obj || obj.cantidad <= 0) return;
    obj.cantidad--;
    alert(`Has usado ${nombre}. Algo raro pasa en esta realidad.`);
    if (obj.cantidad <= 0) {
        inventario = inventario.filter(i => i.nombre !== nombre);
    }
    renderInventario();
    narrar("DEFAULT");
}

function invocarObjeto(nombre) {
    if (nombre === "Story Lord") {
        npcComentario("Story Lord");
        alert("Has invocado al Story Lord. Te juzga en silencio… y en voz alta.");
    } else {
        alert(`Intentas invocar ${nombre}, pero solo obtienes silencio incómodo.`);
    }
    narrar("DEFAULT");
}

// MAPA MULTIVERSO
function initMapaMultiverso() {
    const mapa = document.getElementById("multiversoMapa");
    const mensaje = document.getElementById("multiversoMensaje");
    const portal = document.getElementById("portalSecreto");
    if (!mapa || !mensaje || !portal) return;

    mapa.querySelectorAll(".planeta").forEach(p => {
        p.addEventListener("click", () => {
            const cat = p.getAttribute("data-cat");
            filtrarCategoria(cat);
            mensaje.innerText = `El Story Train viaja al planeta de la categoría: ${cat}.`;
            narrar("DEFAULT");
        });
    });

    setTimeout(() => {
        portal.classList.add("activo");
        mensaje.innerText = "Un portal interdimensional aparece… ¿te atreves a tocarlo?";
    }, 8000 + Math.random() * 8000);

    portal.addEventListener("click", () => {
        if (!portal.classList.contains("activo")) return;
        portal.classList.remove("activo");
        mensaje.innerText = "Has encontrado un portal secreto. Cupón desbloqueado: MULTI100 (100% no canónico).";
        const cuponInput = document.getElementById("cuponInput");
        if (cuponInput) cuponInput.value = "MULTI100";
        alert("Cupón secreto MULTI100 desbloqueado.");
    });
}

document.addEventListener("DOMContentLoaded", () => {
    cargarStats();
    renderCarrito();
    renderLogros();
    renderMisiones();
    actualizarHistoria();
    renderInventario();
    initMapaMultiverso();
});
