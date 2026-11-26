/* =====================================================================
   FUNCIONES PARA EL EXAMEN - Desarrollo Web en Entorno Cliente
   Basado en los ejercicios de UD4 y UD5 (las cookies vienen de UD2).

   Uso:  <script defer src="./funciones_examen.js"></script>
         <script defer src="./index.js"></script>

   Este fichero solo declara funciones: nada se ejecuta al cargarlo.
   Se puede copiar cada función suelta (mira si llama a alguna otra).

   ÍNDICE
    1. Cookies                   8. Aleatorios y arrays
    2. localStorage (extra)      9. Temporizadores
    3. DOM                      10. Formularios y expresiones regulares
    4. Eventos                  11. JSON y fetch
    5. Mover objetos            12. Carrusel
    6. Gestos táctiles          13. Lógica de juegos
    7. Sensor de orientación    14. Clases con atributos privados
                               15. JSON en local
   ===================================================================== */


/* =====================================================================
   1. COOKIES
   OJO: abre la página con Live Server (http://). Con file:// Chrome no
   guarda cookies.
   ===================================================================== */

// setCookie("usuario", "Ana", 7);   // dura 7 días
// setCookie("color", "red");        // sin días: se borra al cerrar el navegador
function setCookie(nombre, valor, dias) {
    let cookie = nombre + "=" + encodeURIComponent(valor) + "; path=/";

    if (dias !== undefined) {
        // 1 día = 24 h * 60 min * 60 s * 1000 ms
        const fecha = new Date(Date.now() + dias * 24 * 60 * 60 * 1000);
        cookie += "; expires=" + fecha.toUTCString();
    }

    document.cookie = cookie;
}

// getCookie("usuario");   // "Ana"  ("" si no existe)
function getCookie(nombre) {
    const clave = nombre + "=";
    const cookies = document.cookie.split(";");   // ["a=1", " b=2"]

    for (let cookie of cookies) {
        cookie = cookie.trim();
        if (cookie.startsWith(clave)) {
            return decodeURIComponent(cookie.substring(clave.length));
        }
    }
    return "";
}

function existeCookie(nombre) {
    return getCookie(nombre) !== "";
}

// Borrar = poner una fecha de caducidad pasada (mismo nombre y mismo path)
function borrarCookie(nombre) {
    document.cookie = nombre + "=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
}

// Devuelve todas como objeto: { usuario: "Ana", color: "red" }
function getTodasLasCookies() {
    const resultado = {};
    if (document.cookie === "") return resultado;

    document.cookie.split(";").forEach(cookie => {
        const [nombre, ...resto] = cookie.trim().split("=");
        resultado[nombre] = decodeURIComponent(resto.join("="));
    });
    return resultado;
}

function borrarTodasLasCookies() {
    Object.keys(getTodasLasCookies()).forEach(borrarCookie);
}

// Pide el nombre solo la primera vez
function saludarUsuario(elemento) {
    let nombre = getCookie("nombre");

    if (!nombre) {
        nombre = prompt("Introduce tu nombre");
        if (!nombre) return;              // canceló o lo dejó vacío
        setCookie("nombre", nombre, 30);
    }
    elemento.textContent = "Hola " + nombre;
}

// Contador de visitas
function contarVisitas() {
    const visitas = Number(getCookie("visitas")) + 1;   // Number("") es 0
    setCookie("visitas", visitas, 365);
    return visitas;
}

// Color de fondo que se recuerda al recargar
function cambiarFondo(color) {
    setCookie("color", color, 30);
    document.body.style.backgroundColor = color;
}

function restaurarFondo() {
    document.body.style.backgroundColor = getCookie("color");
}


/* =====================================================================
   2. localStorage (extra, no sale en tus ejercicios)
   No caduca. sessionStorage es igual pero se borra al cerrar la pestaña.
   ===================================================================== */

function guardarLocal(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));   // solo guarda texto
}

function leerLocal(clave, porDefecto = null) {
    const texto = localStorage.getItem(clave);
    return texto === null ? porDefecto : JSON.parse(texto);
}

function borrarLocal(clave) {
    localStorage.removeItem(clave);       // localStorage.clear() borra todo
}


/* =====================================================================
   3. DOM
   ===================================================================== */

// crearElemento("p", { texto: "Hola", clase: "letra", id: "p1" }, contenedor);
function crearElemento(etiqueta, { texto, clase, id } = {}, padre) {
    const elemento = document.createElement(etiqueta);
    if (texto !== undefined) elemento.textContent = texto;
    if (clase) elemento.className = clase;
    if (id !== undefined) elemento.id = id;
    if (padre) padre.appendChild(elemento);
    return elemento;
}

function vaciar(elemento) {
    elemento.innerHTML = "";
}

// Añade la clase CSS y borra el elemento cuando termina la animación
// (la clase DEBE tener una animation en el CSS, si no nunca se borra)
function eliminarConAnimacion(elemento, clase = "removing") {
    elemento.classList.add(clase);
    elemento.addEventListener("animationend", () => elemento.remove(), { once: true });
}

// Lista de la compra: texto + checkbox + botón borrar
function anadirItem(lista, texto) {
    if (texto.trim() === "") return;

    const item = crearElemento("div", { clase: "groceryItem" }, lista);
    crearElemento("p", { texto: texto.trim() }, item);
    const check = crearElemento("input", {}, item);
    check.type = "checkbox";
    crearElemento("button", { texto: "🚮", clase: "deleteButton" }, item);
}

// Abecedario clicable (ahorcado)
function generarAbecedario(contenedor) {
    for (let i = "A".charCodeAt(0); i <= "Z".charCodeAt(0); i++) {
        crearElemento("p", { texto: String.fromCharCode(i), clase: "letra" }, contenedor);
    }
}

// Color REAL (también el puesto desde el CSS). Devuelve "rgb(0, 128, 0)"
// elemento.style.backgroundColor solo lee el puesto desde JS o style=""
function colorDeFondo(elemento) {
    return getComputedStyle(elemento).backgroundColor;
}

// Cambiar de hoja de estilos. link = <link id="style" href="./style1.css">
function alternarEstilos(link, ruta1, ruta2) {
    const usandoPrimera = link.getAttribute("href") === ruta1;
    link.setAttribute("href", usandoPrimera ? ruta2 : ruta1);
}


/* =====================================================================
   4. EVENTOS
   ===================================================================== */

// Delegación: UN listener en el padre sirve también para hijos creados luego.
// delegar(lista, ".deleteButton", "click", boton =>
//     eliminarConAnimacion(boton.closest(".groceryItem")));
function delegar(contenedor, selector, tipo, callback) {
    contenedor.addEventListener(tipo, event => {
        const objetivo = event.target.closest(selector);
        if (objetivo && contenedor.contains(objetivo)) {
            callback(objetivo, event);
        }
    });
}

function efectoHover(elemento, colorEncima, colorFuera) {
    elemento.addEventListener("mouseover", () => elemento.style.backgroundColor = colorEncima);
    elemento.addEventListener("mouseout", () => elemento.style.backgroundColor = colorFuera);
}

// alPulsarTecla(tecla => console.log(tecla));   // "a", "Enter", "ArrowUp", " "
function alPulsarTecla(callback) {
    document.addEventListener("keydown", event => callback(event.key, event));
}

/* Recordatorio de eventos
   Ratón:   click, dblclick, mousedown, mousemove, mouseup, mouseover, mouseout, contextmenu
   Táctil:  touchstart, touchmove, touchend, touchcancel
   Teclado: keydown, keyup
   Form:    submit, input, change, focus, blur
   Otros:   scroll, resize, load, DOMContentLoaded, animationend, transitionend

   event.target            -> elemento donde ocurrió
   event.currentTarget     -> elemento que tiene el listener
   event.preventDefault()  -> anula la acción por defecto (enviar form, scroll...)
   event.stopPropagation() -> evita que suba a los padres
*/


/* =====================================================================
   5. MOVER OBJETOS
   Ratón: event.clientX / event.clientY
   Táctil: event.touches[0].clientX  (en touchend: event.changedTouches[0])
   ===================================================================== */

// Mantiene el valor entre un mínimo y un máximo
function limitar(valor, min, max) {
    return Math.max(min, Math.min(valor, max));
}

// Coloca el elemento sin que se salga de su contenedor (o de la ventana)
function colocar(elemento, x, y) {
    const padre = elemento.offsetParent;
    const esPagina = !padre || padre === document.body || padre === document.documentElement;
    const pagina = document.documentElement;
    // scrollWidth / scrollHeight = tamaño de TODA la página, no solo lo visible
    const ancho = esPagina ? pagina.scrollWidth : padre.clientWidth;
    const alto = esPagina ? Math.max(window.innerHeight, pagina.scrollHeight) : padre.clientHeight;

    elemento.style.left = limitar(x, 0, ancho - elemento.offsetWidth) + "px";
    elemento.style.top = limitar(y, 0, alto - elemento.offsetHeight) + "px";
}

// ARRASTRAR con ratón y con el dedo (necesita colocar y limitar)
// hacerArrastrable(document.getElementById("caja"), { colorActivo: "red" });
function hacerArrastrable(elemento, { colorActivo, alSoltar } = {}) {
    let arrastrando = false;
    let offsetX = 0;     // distancia entre el puntero y la esquina del elemento
    let offsetY = 0;
    let colorOriginal = "";

    elemento.style.position = "absolute";
    elemento.style.margin = "0";
    elemento.style.transition = "none";
    elemento.style.touchAction = "none";    // el dedo no hace scroll sobre él
    elemento.style.userSelect = "none";

    function empezar(x, y) {
        arrastrando = true;
        offsetX = elemento.offsetLeft - x;
        offsetY = elemento.offsetTop - y;
        colorOriginal = elemento.style.backgroundColor;
        if (colorActivo) elemento.style.backgroundColor = colorActivo;
    }

    function mover(x, y) {
        if (arrastrando) colocar(elemento, x + offsetX, y + offsetY);
    }

    function soltar() {
        if (!arrastrando) return;
        arrastrando = false;
        elemento.style.backgroundColor = colorOriginal;
        if (alSoltar) alSoltar(elemento);
    }

    // RATÓN: move y up van en document para no "perder" el elemento
    elemento.addEventListener("mousedown", e => {
        if (e.button !== 0) return;          // solo botón izquierdo
        e.preventDefault();
        empezar(e.clientX, e.clientY);
    });
    document.addEventListener("mousemove", e => mover(e.clientX, e.clientY));
    document.addEventListener("mouseup", soltar);

    // TÁCTIL: los eventos siguen llegando al elemento donde empezó el toque
    elemento.addEventListener("touchstart", e => {
        empezar(e.touches[0].clientX, e.touches[0].clientY);
    });
    elemento.addEventListener("touchmove", e => {
        e.preventDefault();
        mover(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    elemento.addEventListener("touchend", soltar);
    elemento.addEventListener("touchcancel", soltar);
}

// CLICK (o toque simple) en el contenedor: el objeto va a ese punto
// moverAlClick(document.getElementById("pelota"), document.getElementById("zona"));
// (el objeto tiene que estar dentro del contenedor; necesita colocar y limitar)
function moverAlClick(elemento, contenedor) {
    if (getComputedStyle(contenedor).position === "static") {
        contenedor.style.position = "relative";
    }
    elemento.style.position = "absolute";
    elemento.style.margin = "0";

    contenedor.addEventListener("click", e => {
        const zona = contenedor.getBoundingClientRect();
        // restamos la mitad del tamaño para que quede centrado en el puntero
        const x = e.clientX - zona.left - contenedor.clientLeft - elemento.offsetWidth / 2;
        const y = e.clientY - zona.top - contenedor.clientTop - elemento.offsetHeight / 2;
        colocar(elemento, x, y);
    });
}

// Click para "coger" y otro click para "soltar" (sigue al ratón)
function cogerYSoltar(elemento) {
    let cogido = false;
    elemento.style.position = "absolute";
    elemento.style.margin = "0";

    elemento.addEventListener("click", e => {
        e.stopPropagation();
        cogido = !cogido;
    });
    document.addEventListener("mousemove", e => {
        if (!cogido) return;
        const caja = elemento.getBoundingClientRect();
        // posición actual + lo que falta para que el centro llegue al puntero
        colocar(elemento,
            elemento.offsetLeft + e.clientX - caja.left - caja.width / 2,
            elemento.offsetTop + e.clientY - caja.top - caja.height / 2);
    });
}

// Mover con las flechas del teclado
function moverConTeclado(elemento, paso = 10) {
    elemento.style.position = "absolute";
    elemento.style.margin = "0";

    const direcciones = {
        ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]
    };

    document.addEventListener("keydown", e => {
        const direccion = direcciones[e.key];
        if (!direccion) return;
        e.preventDefault();
        colocar(elemento,
            elemento.offsetLeft + direccion[0] * paso,
            elemento.offsetTop + direccion[1] * paso);
    });
}

// ¿Se tocan dos elementos? (soltar en una zona, colisiones)
// hacerArrastrable(caja, { alSoltar: c => { if (seTocan(c, meta)) alert("¡Dentro!"); } });
function seTocan(a, b) {
    const r1 = a.getBoundingClientRect();
    const r2 = b.getBoundingClientRect();
    return r1.left < r2.right && r1.right > r2.left &&
           r1.top < r2.bottom && r1.bottom > r2.top;
}


/* =====================================================================
   6. GESTOS TÁCTILES
   e.touches        -> dedos que hay ahora en la pantalla
   e.changedTouches -> dedos que han cambiado (usar en touchend)
   Para probar en PC: F12 -> modo dispositivo (Ctrl+Shift+M)
   ===================================================================== */

// "izquierda", "derecha", "arriba", "abajo" o "" si apenas se movió
function calcularDireccion(x1, y1, x2, y2, minimo = 30) {
    const dx = x2 - x1;
    const dy = y2 - y1;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < minimo) return "";

    if (Math.abs(dx) > Math.abs(dy)) {
        return dx > 0 ? "derecha" : "izquierda";
    }
    return dy > 0 ? "abajo" : "arriba";
}

// SWIPE:  alDeslizar(caja, dir => caja.textContent = dir);
function alDeslizar(elemento, callback) {
    let inicioX = 0;
    let inicioY = 0;
    elemento.style.touchAction = "none";

    elemento.addEventListener("touchstart", e => {
        inicioX = e.touches[0].clientX;
        inicioY = e.touches[0].clientY;
    });

    elemento.addEventListener("touchend", e => {
        const fin = e.changedTouches[0];
        const direccion = calcularDireccion(inicioX, inicioY, fin.clientX, fin.clientY);
        if (direccion) callback(direccion);
    });
}

// DOBLE TOQUE:  alDobleToque(img, () => img.classList.toggle("redonda"));
function alDobleToque(elemento, callback, margen = 300) {
    let ultimoToque = 0;

    elemento.addEventListener("touchend", e => {
        const ahora = Date.now();
        if (ahora - ultimoToque < margen) {
            e.preventDefault();          // evita el zoom del navegador
            callback(e);
            ultimoToque = 0;
        } else {
            ultimoToque = ahora;
        }
    });
}

// PULSACIÓN LARGA: se ejecuta UNA vez si mantienes el dedo
function alMantener(elemento, callback, ms = 800) {
    let espera;
    const cancelar = () => clearTimeout(espera);

    elemento.addEventListener("touchstart", () => {
        cancelar();
        espera = setTimeout(callback, ms);
    });
    elemento.addEventListener("touchmove", cancelar);
    elemento.addEventListener("touchend", cancelar);
    elemento.addEventListener("touchcancel", cancelar);
}

// Se REPITE cada X ms mientras el dedo siga apoyado
function mientrasMantiene(elemento, callback, ms = 1000) {
    let intervalo;
    const parar = () => clearInterval(intervalo);

    elemento.addEventListener("touchstart", () => {
        parar();
        intervalo = setInterval(callback, ms);
    });
    elemento.addEventListener("touchend", parar);
    elemento.addEventListener("touchcancel", parar);
}

// Distancia entre los dos primeros dedos
function distanciaDedos(touches) {
    return Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY
    );
}

// PELLIZCO para hacer zoom (necesita distanciaDedos y limitar)
function hacerZoomPellizco(elemento, min = 0.5, max = 3) {
    let escala = 1;
    let escalaInicial = 1;
    let distanciaInicial = 0;
    elemento.style.touchAction = "none";

    elemento.addEventListener("touchstart", e => {
        if (e.touches.length === 2) {
            distanciaInicial = distanciaDedos(e.touches);
            escalaInicial = escala;
        }
    });

    elemento.addEventListener("touchmove", e => {
        if (e.touches.length !== 2 || distanciaInicial === 0) return;
        e.preventDefault();
        const proporcion = distanciaDedos(e.touches) / distanciaInicial;
        escala = limitar(escalaInicial * proporcion, min, max);
        elemento.style.scale = escala;
    }, { passive: false });
}


/* =====================================================================
   7. SENSOR DE ORIENTACIÓN (solo móvil y con https)
   alpha: giro en Z (0..360)  beta: adelante/atrás  gamma: izquierda/derecha
   ===================================================================== */

// activarOrientacion(boton, e => div.style.rotate = `${-e.alpha}deg`);
function activarOrientacion(boton, callback) {
    boton.addEventListener("click", () => {      // iOS exige un click del usuario
        const escuchar = () => window.addEventListener("deviceorientation", callback);

        if (typeof DeviceOrientationEvent.requestPermission === "function") {
            // iOS 13+
            DeviceOrientationEvent.requestPermission()
                .then(estado => {
                    if (estado === "granted") escuchar();
                    else console.error("Permiso rechazado");
                })
                .catch(console.error);
        } else {
            // Android y otros
            escuchar();
        }
    });
}


/* =====================================================================
   8. ALEATORIOS Y ARRAYS
   ===================================================================== */

// Entero entre min y max, ambos incluidos:  aleatorio(1, 6)
function aleatorio(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function elementoAleatorio(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function colorAleatorio() {
    return `rgb(${aleatorio(0, 255)}, ${aleatorio(0, 255)}, ${aleatorio(0, 255)})`;
}

function letraAleatoria() {
    return String.fromCharCode(97 + aleatorio(0, 25));   // 97 = "a"
}

// Fisher-Yates. Devuelve una copia barajada
function barajar(array) {
    const copia = [...array];
    for (let i = copia.length - 1; i > 0; i--) {
        const j = aleatorio(0, i);
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
}

/* Recordatorio de arrays
   a.forEach(x => ...)          recorre
   a.map(x => x * 2)            array nuevo transformado
   a.filter(x => x > 15)        array nuevo con los que cumplen
   a.find(x => x.id === 2)      primer elemento que cumple (o undefined)
   a.reduce((s, x) => s + x, 0) acumula (suma)
   a.some(...) / a.every(...)   ¿alguno? / ¿todos?
   a.includes(x), a.indexOf(x)  buscar (-1 si no está)
   a.push, a.pop, a.shift, a.unshift, a.splice(pos, cuantos), a.slice(ini, fin)
   a.sort((x, y) => x - y)      ordena números
   a.join(", ")  /  texto.split(",")
   Object.keys(o), Object.values(o), Object.entries(o)
*/


/* =====================================================================
   9. TEMPORIZADORES
   setTimeout(fn, ms)  -> una vez      clearTimeout(id)
   setInterval(fn, ms) -> repetido     clearInterval(id)
   ===================================================================== */

// 125000 ms -> "02:05"
function formatearTiempo(ms) {
    const total = Math.floor(ms / 1000);
    const minutos = String(Math.floor(total / 60)).padStart(2, "0");
    const segundos = String(total % 60).padStart(2, "0");
    return `${minutos}:${segundos}`;
}

// const reloj = crearCronometro(document.getElementById("clock"));
// reloj.iniciar(); reloj.parar(); reloj.reiniciar();     (usa formatearTiempo)
function crearCronometro(salida) {
    let ms = 0;
    let intervalo = null;
    const pintar = () => salida.textContent = formatearTiempo(ms);

    return {
        iniciar() {
            if (intervalo !== null) return;   // evita dos intervalos a la vez
            intervalo = setInterval(() => { ms += 1000; pintar(); }, 1000);
        },
        parar() {
            clearInterval(intervalo);
            intervalo = null;
        },
        reiniciar() {
            ms = 0;
            pintar();
        }
    };
}

// cuentaAtras(5, s => p.textContent = s, () => alert("¡Tiempo!"));
function cuentaAtras(segundos, cadaSegundo, alTerminar) {
    cadaSegundo(segundos);
    const intervalo = setInterval(() => {
        segundos--;
        cadaSegundo(segundos);
        if (segundos <= 0) {
            clearInterval(intervalo);
            alTerminar();
        }
    }, 1000);
    return intervalo;
}

// Pausa para usar con async/await:  await esperar(500);
function esperar(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Parpadeo (usa esperar)
async function parpadear(elemento, veces = 2, ms = 200) {
    for (let i = 0; i < veces; i++) {
        elemento.style.opacity = "0.3";
        await esperar(ms);
        elemento.style.opacity = "1";
        await esperar(ms);
    }
}

// Simón dice: hace parpadear los elementos en orden (usa parpadear)
async function reproducirSecuencia(elementos) {
    for (const elemento of elementos) {
        await parpadear(elemento, 1, 300);
    }
}

// Juego de reflejos: tras 2-6 s se pone verde durante un instante (usa aleatorio)
function ponerVerdeAlAzar(elemento, duracion = 200) {
    setTimeout(() => {
        elemento.style.backgroundColor = "rgb(0, 128, 0)";
        setTimeout(() => elemento.style.backgroundColor = "rgb(255, 68, 0)", duracion);
    }, aleatorio(2, 6) * 1000);
}


/* =====================================================================
   10. FORMULARIOS Y EXPRESIONES REGULARES
   ^ inicio  $ fin  \d dígito  \w letra/número/_  \s espacio  . cualquiera
   + (1 o más)  * (0 o más)  ? (0 o 1)  {6} exactas  {6,} mínimo  {2,5} rango
   regex.test(texto) -> true / false
   ===================================================================== */

const tieneMayuscula = texto => /[A-Z]/.test(texto);
const tieneMinuscula = texto => /[a-z]/.test(texto);
const tieneNumero    = texto => /\d/.test(texto);
const tieneEspecial  = texto => /[!@#$%^&*]/.test(texto);
const longitudMinima = texto => /^.{6,}$/.test(texto);
const soloNumeros    = texto => /^\d+$/.test(texto);
const nombreValido   = texto => /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ\s]{1,50}$/.test(texto.trim());
const emailValido    = texto => /^[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(texto);
const telefonoValido = texto => /^[6789]\d{8}$/.test(texto);
const tarjetaValida  = texto => /^\d{13,19}$/.test(texto.replaceAll(" ", ""));
const cvvValido      = texto => /^\d{3,4}$/.test(texto);

// Contraseña segura (usa las de arriba)
function passwordValida(texto) {
    return longitudMinima(texto) && tieneMayuscula(texto) &&
           tieneMinuscula(texto) && tieneNumero(texto);
}

// Verde o rojo mientras escribe
// input.addEventListener("input", () => pintarRequisito(li, input.value, tieneMayuscula));
function pintarRequisito(elemento, valor, validador) {
    elemento.style.color = validador(valor) ? "green" : "red";
}

// Marca el borde y apunta el error en el array
function validarCampo(input, validador, mensaje, errores) {
    const correcto = validador(input.value);
    input.style.border = correcto ? "1px solid green" : "1px solid red";
    if (!correcto) errores.push(mensaje);
    return correcto;
}

// Pinta los errores uno por línea (textContent NO interpreta "<br>")
function mostrarErrores(contenedor, errores) {
    contenedor.innerHTML = "";
    errores.forEach(error => {
        const p = document.createElement("p");
        p.textContent = error;
        contenedor.appendChild(p);
    });
}

// Evita que se envíe si hay errores (usa validarCampo y mostrarErrores)
// validarFormulario(form, [
//     { id: "email", validador: emailValido, mensaje: "Email no válido" }
// ], salida, () => alert("Todo bien"));
function validarFormulario(form, reglas, salida, alCorrecto) {
    form.addEventListener("submit", event => {
        event.preventDefault();
        const errores = [];

        reglas.forEach(({ id, validador, mensaje }) =>
            validarCampo(document.getElementById(id), validador, mensaje, errores));

        mostrarErrores(salida, errores);
        if (errores.length === 0) alCorrecto();
    });
}

// "12345678" -> "1234 5678"   (solo dígitos, máximo 16)
function formatearTarjeta(valor) {
    const digitos = valor.replace(/\D/g, "").slice(0, 16);
    return digitos.replace(/(.{4})(?=.)/g, "$1 ");
}

// "1234" -> "1234 **** **** ****"   (usa formatearTarjeta)
function tarjetaConAsteriscos(valor) {
    const digitos = valor.replace(/\D/g, "").slice(0, 16).padEnd(16, "*");
    return digitos.replace(/(.{4})(?=.)/g, "$1 ");
}


/* =====================================================================
   11. JSON Y FETCH
   JSON.stringify(objeto) -> texto      JSON.parse(texto) -> objeto
   ===================================================================== */

// Con async/await. fetch NO falla con un 404: hay que mirar respuesta.ok
// const datos = await obtenerJSON("./objects.json");   (necesita http://)
async function obtenerJSON(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error("Error HTTP " + respuesta.status);
    return respuesta.json();
}

// Lo mismo con then/catch
function cargarDatos(url, callback) {
    fetch(url)
        .then(respuesta => {
            if (!respuesta.ok) throw new Error("Error HTTP " + respuesta.status);
            return respuesta.json();
        })
        .then(callback)
        .catch(error => console.error(error));
}

// Enviar datos (POST)
async function enviarJSON(url, objeto) {
    const respuesta = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(objeto)
    });
    if (!respuesta.ok) throw new Error("Error HTTP " + respuesta.status);
    return respuesta.json();
}

// crearURL("https://www.omdbapi.com/", { s: "star wars", page: 2, apikey: apiKey })
function crearURL(base, parametros) {
    return base + "?" + new URLSearchParams(parametros);
}

// Pintar el JSON de colores: pintarColores(datos.colors, display);
function pintarColores(colores, contenedor) {
    colores.forEach(color => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.style.backgroundColor = color.code.hex;

        // ?? pone un valor si falta la propiedad (white no tiene type)
        [color.color, color.category, color.type ?? "-", color.code.hex].forEach(dato => {
            const p = document.createElement("p");
            p.textContent = dato;
            card.appendChild(p);
        });

        contenedor.appendChild(card);
    });
}

// Pintar películas de OMDb (AÑADE al final; usa vaciar() en una búsqueda nueva)
function pintarPeliculas(datos, contenedor) {
    (datos.Search ?? []).forEach(pelicula => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.dataset.id = pelicula.imdbID;     // data-id="tt..."

        const img = document.createElement("img");
        img.src = pelicula.Poster;
        img.alt = pelicula.Title;

        const titulo = document.createElement("p");
        titulo.textContent = pelicula.Title;

        card.append(img, titulo);
        contenedor.appendChild(card);
    });
}

// Scroll infinito. No pide otra página hasta que termina la anterior
// scrollInfinito(async () => { ...await obtenerJSON(...); pagina++; });
function scrollInfinito(cargarMas, margen = 10) {
    let cargando = false;

    window.addEventListener("scroll", async () => {
        const alFinal = window.scrollY + window.innerHeight >=
                        document.documentElement.scrollHeight - margen;
        if (!alFinal || cargando) return;

        cargando = true;
        try {
            await cargarMas();
        } catch (error) {
            console.error(error);
        } finally {
            cargando = false;
        }
    });
}

/* Módulos:  <script type="module" src="./index.js"></script>
   export const apiKey = "...";                (en apiKey.js)
   import { apiKey } from "./apiKey.js";       (en index.js)
*/


/* =====================================================================
   12. CARRUSEL (botones y dedo)
   CSS: contenedor overflow:hidden; track display:flex; cada imagen flex: 0 0 100%
   ===================================================================== */

// const c = crearCarrusel(track, 4);
// next.addEventListener("click", c.siguiente);
// prev.addEventListener("click", c.anterior);
// alDeslizar(contenedor, dir => {
//     if (dir === "izquierda") c.siguiente();
//     if (dir === "derecha") c.anterior();
// });
function crearCarrusel(track, total) {
    let actual = 0;

    function ir(indice) {
        actual = (indice + total) % total;       // da la vuelta en ambos sentidos
        track.style.transform = `translateX(-${actual * 100}%)`;
    }

    return {
        ir,
        siguiente: () => ir(actual + 1),
        anterior: () => ir(actual - 1)
    };
}


/* =====================================================================
   13. LÓGICA DE JUEGOS
   ===================================================================== */

// TRES EN RAYA: devuelve "X", "O" o "" (tabla = <table> de 3x3)
function ganadorTresEnRaya(tabla) {
    const c = [...tabla.querySelectorAll("td")].map(td => td.textContent.trim());
    const lineas = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],     // filas
        [0, 3, 6], [1, 4, 7], [2, 5, 8],     // columnas
        [0, 4, 8], [2, 4, 6]                 // diagonales
    ];

    for (const [a, b, d] of lineas) {
        if (c[a] !== "" && c[a] === c[b] && c[b] === c[d]) return c[a];
    }
    return "";
}

// AHORCADO: ("SAN SEBASTIAN", "SA") -> "S A _   S _ _ A S _ _ A _"
function revelarPalabra(palabra, letrasDichas) {
    return [...palabra]
        .map(letra => letra === " " || letrasDichas.includes(letra) ? letra : "_")
        .join(" ");
}

function palabraAdivinada(palabra, letrasDichas) {
    return [...palabra].every(letra => letra === " " || letrasDichas.includes(letra));
}

// PAREJAS: (usa barajar y colorAleatorio)
// CSS: .card { width: 100px; height: 140px }
//      .card.hidden { background-color: gray !important }
//      .card.removed { visibility: hidden }
function juegoParejas(tablero, numeroParejas) {
    const colores = Array.from({ length: numeroParejas }, colorAleatorio);
    const cartas = barajar([...colores, ...colores]);
    let primera = null;
    let bloqueado = false;

    cartas.forEach(color => {
        const carta = document.createElement("div");
        carta.className = "card hidden";
        carta.dataset.color = color;
        carta.style.backgroundColor = color;
        tablero.appendChild(carta);
    });

    tablero.addEventListener("click", e => {
        const carta = e.target.closest(".card.hidden");
        if (!carta || bloqueado) return;

        carta.classList.remove("hidden");

        if (!primera) {
            primera = carta;
            return;
        }

        bloqueado = true;
        const acierto = primera.dataset.color === carta.dataset.color;

        setTimeout(() => {
            [primera, carta].forEach(c => c.classList.add(acierto ? "removed" : "hidden"));
            primera = null;
            bloqueado = false;
        }, 1000);
    });
}

// CALCULADORA sin eval()
function calcular(a, operacion, b) {
    a = Number(a);
    b = Number(b);
    switch (operacion) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return b === 0 ? "Error" : a / b;
        default:  return "Error";
    }
}


/* =====================================================================
   14. CLASES CON ATRIBUTOS PRIVADOS (#)
   ===================================================================== */

class Libro {
    #titulo;
    #autor;
    #leido;
    #fechaLectura;

    constructor(titulo, autor, leido = false, fechaLectura = null) {
        this.#titulo = titulo;
        this.#autor = autor;
        this.#leido = leido;
        this.#fechaLectura = fechaLectura;
    }

    get titulo() { return this.#titulo; }       // se usa: libro.titulo
    get autor() { return this.#autor; }
    get leido() { return this.#leido; }
    get fechaLectura() { return this.#fechaLectura; }

    marcarLeido() {
        this.#leido = true;
        this.#fechaLectura = new Date();
    }
}

class ListaLibros {
    #libros = [];

    anadir(libro) { this.#libros.push(libro); }

    get total() { return this.#libros.length; }
    get leidos() { return this.#libros.filter(l => l.leido); }
    get pendientes() { return this.#libros.filter(l => !l.leido); }

    terminarActual() {
        this.pendientes[0]?.marcarLeido();      // ?. no falla si no hay ninguno
    }

    pintar(contenedor, libros = this.#libros) {
        contenedor.innerHTML = libros.map(l => `
            <div class="book">
                <h2>${l.titulo}</h2>
                <p>${l.autor}</p>
                <p>${l.leido ? "Leído" : "No leído"}</p>
                <p>${l.fechaLectura ? l.fechaLectura.toLocaleDateString("es-ES") : ""}</p>
            </div>`).join("");
    }
}


/* =====================================================================
   15. JSON EN LOCAL (crear, guardar, cargar y sacar datos)
   El navegador NO puede escribir un .json en el disco por su cuenta.
   Opciones: guardarlo en localStorage o descargarlo como fichero.
   Usa guardarLocal y leerLocal (sección 2).

   Formato JSON: claves y textos con comillas DOBLES, sin comas finales,
   sin comentarios y sin funciones.
   ===================================================================== */

// ---------- CREAR Y CONVERTIR ----------

// Objeto o array -> texto JSON con sangrías (2 espacios)
function crearJSON(datos) {
    return JSON.stringify(datos, null, 2);
}

// Texto -> objeto. Si el texto está mal escrito no rompe el programa
function leerTextoJSON(texto, porDefecto = null) {
    try {
        return JSON.parse(texto);
    } catch (error) {
        console.error("JSON no válido:", error.message);
        return porDefecto;
    }
}

// Crea un objeto con los campos de un formulario (cada campo necesita name="")
// <input name="titulo">  ->  { titulo: "..." }
function formularioAObjeto(form) {
    return Object.fromEntries(new FormData(form));
}


// ---------- LISTA GUARDADA EN localStorage ----------
// const nuevo = anadirALista("libros", { titulo: "El Quijote", leido: false });
// actualizarEnLista("libros", nuevo.id, { leido: true });
// borrarDeLista("libros", nuevo.id);

function obtenerLista(clave) {
    return leerLocal(clave, []);
}

// Añade un objeto con un id automático y lo devuelve
function anadirALista(clave, objeto) {
    const lista = obtenerLista(clave);
    const id = Math.max(0, ...lista.map(item => item.id ?? 0)) + 1;
    const nuevo = { ...objeto, id };

    lista.push(nuevo);
    guardarLocal(clave, lista);
    return nuevo;
}

// El id es un NÚMERO. Si viene de dataset o de un input: Number(valor)
function buscarEnLista(clave, id) {
    return obtenerLista(clave).find(item => item.id === id);
}

function actualizarEnLista(clave, id, cambios) {
    const lista = obtenerLista(clave).map(item =>
        item.id === id ? { ...item, ...cambios, id } : item);
    guardarLocal(clave, lista);
}

function borrarDeLista(clave, id) {
    guardarLocal(clave, obtenerLista(clave).filter(item => item.id !== id));
}

// Guardar un objeto en una cookie (solo datos pequeños, máximo unos 4 KB)
// Usa setCookie y getCookie (sección 1)
function guardarCookieJSON(nombre, datos, dias) {
    setCookie(nombre, JSON.stringify(datos), dias);
}

function leerCookieJSON(nombre, porDefecto = null) {
    const texto = getCookie(nombre);
    return texto ? leerTextoJSON(texto, porDefecto) : porDefecto;
}


// ---------- CARGAR DE UN FICHERO ----------

// 1) Fichero .json de tu proyecto (con Live Server): usa obtenerJSON
//      const datos = await obtenerJSON("./objects.json");
//      pintarColores(datos.colors, display);

// 2) La primera vez lee el .json; después usa lo guardado en localStorage
//      const colores = await cargarInicial("colores", "./objects.json");
async function cargarInicial(clave, ruta) {
    let datos = leerLocal(clave);

    if (datos === null) {
        datos = await obtenerJSON(ruta);
        guardarLocal(clave, datos);
    }
    return datos;
}

// 3) Fichero que elige el usuario: <input type="file" id="fichero" accept=".json">
//      alElegirJSON(document.getElementById("fichero"), datos => console.log(datos));
function alElegirJSON(input, callback, alFallar = console.error) {
    input.addEventListener("change", async () => {
        const fichero = input.files[0];
        if (!fichero) return;

        let datos;
        try {
            datos = JSON.parse(await fichero.text());
        } catch (error) {
            alFallar(error);
            return;
        } finally {
            input.value = "";        // permite volver a elegir el mismo fichero
        }
        callback(datos);
    });
}

// Descargar los datos como fichero .json (llamar desde un click)
//      boton.addEventListener("click", () => descargarJSON(obtenerLista("libros"), "libros.json"));
function descargarJSON(datos, nombreFichero = "datos.json") {
    const blob = new Blob([crearJSON(datos)], { type: "application/json" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = nombreFichero;
    enlace.click();
    URL.revokeObjectURL(enlace.href);
}


// ---------- COGER LOS DATOS ----------
// Ejemplo con objects.json:  const lista = datos.colors;

// buscarPor(lista, "color", "red")        -> el primero que coincide
function buscarPor(lista, propiedad, valor) {
    return lista.find(item => item[propiedad] === valor);
}

// filtrarPor(lista, "type", "primary")    -> todos los que coinciden
function filtrarPor(lista, propiedad, valor) {
    return lista.filter(item => item[propiedad] === valor);
}

// extraer(lista, "color")                 -> ["black", "white", "red", ...]
function extraer(lista, propiedad) {
    return lista.map(item => item[propiedad]);
}

// Dato anidado: obtenerDato(datos, "colors.0.code.hex")  -> "#000"
// Si no existe devuelve undefined (no da error)
function obtenerDato(objeto, ruta) {
    return ruta.split(".").reduce((actual, clave) => actual?.[clave], objeto);
}

// contarPor(lista, "category")            -> { hue: 5, value: 1 }
function contarPor(lista, propiedad) {
    return lista.reduce((cuenta, item) => {
        cuenta[item[propiedad]] = (cuenta[item[propiedad]] ?? 0) + 1;
        return cuenta;
    }, {});
}

// ordenarPor(lista, "color")  -> copia ordenada (texto o números)
function ordenarPor(lista, propiedad) {
    return [...lista].sort((a, b) =>
        String(a[propiedad]).localeCompare(String(b[propiedad]), "es", { numeric: true }));
}

// Recorrer un objeto cualquiera: clave y valor
function recorrerObjeto(objeto, callback) {
    Object.entries(objeto).forEach(([clave, valor]) => callback(clave, valor));
}

// Pinta cualquier lista de objetos planos en una tabla
function pintarTabla(lista, contenedor) {
    contenedor.innerHTML = "";
    if (lista.length === 0) return;

    const tabla = contenedor.appendChild(document.createElement("table"));
    const columnas = Object.keys(lista[0]);

    const cabecera = tabla.insertRow();
    columnas.forEach(columna => {
        const th = document.createElement("th");
        th.textContent = columna;
        cabecera.appendChild(th);
    });

    lista.forEach(item => {
        const fila = tabla.insertRow();
        columnas.forEach(columna => fila.insertCell().textContent = item[columna] ?? "");
    });
}
