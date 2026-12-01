// --- REFERENCIAS A PANTALLAS ---
const pantallaInicio = document.getElementById("pantalla-inicio");
const pantallaConfig = document.getElementById("pantalla-config");
const pantallaJuego = document.getElementById("pantalla-juego");
const pantallaFinal = document.getElementById("pantalla-final");

// --- ELEMENTOS DE CONFIGURACIÓN E INICIO ---
const resumenDificultad = document.getElementById("resumen-dificultad");
const resumenSonido = document.getElementById("resumen-sonido");
const btnJugar = document.getElementById("btn-jugar");
const btnIrConfig = document.getElementById("btn-ir-config");
const btnToggleSonido = document.getElementById("btn-toggle-sonido");
const btnVolverInicio = document.getElementById("btn-volver-inicio");
const botonesDificultad = document.querySelectorAll(".btn-dif");

// --- ELEMENTOS DE JUEGO ---
const hudNivel = document.getElementById("hud-nivel");
const hudNivelMax = document.getElementById("hud-nivel-max");
const hudAvance = document.getElementById("hud-avance");
const hudPuntos = document.getElementById("hud-puntos");
const hudVidas = document.getElementById("hud-vidas");
const btnSonidoHud = document.getElementById("btn-sonido-hud");

const etiquetaTema = document.getElementById("etiqueta-tema");
const textoPregunta = document.getElementById("texto-pregunta");
const gridOpciones = document.getElementById("grid-opciones");
const feedback = document.getElementById("feedback");

// --- ELEMENTOS DE PANTALLA FINAL ---
const tituloFinal = document.getElementById("titulo-final");
const subtituloFinal = document.getElementById("subtitulo-final");
const finalPuntos = document.getElementById("final-puntos");
const finalNivel = document.getElementById("final-nivel");
const finalAciertos = document.getElementById("final-aciertos");
const btnVolverJugar = document.getElementById("btn-volver-jugar");
const btnFinalInicio = document.getElementById("btn-final-inicio");

// --- VARIABLES DEL JUEGO ---
let sonidoActivo = true;
let dificultad = "Medio"; // "Básico" | "Medio" | "Avanzado"
let nivelMaximo = 2;
let aciertosPorNivel = 3;

let puntos = 0;
let vidas = 3;
let nivel = 1;
let aciertosEnNivel = 0;
let aciertosTotales = 0;
let respuestaCorrecta = 0;
let opcionesActuales = [];
let juegoActivo = false;
let audioCtx = null;

// --- EFECTOS DE SONIDO (WEB AUDIO API) ---
function reproducirSonido(tipo) {
  if (!sonidoActivo) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextClass();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    let freq = 440;
    let dur = 0.14;
    if (tipo === "acierto") {
      freq = 640;
      dur = 0.13;
    } else if (tipo === "nivel") {
      freq = 880;
      dur = 0.25;
    } else if (tipo === "error") {
      freq = 180;
      dur = 0.22;
    } else if (tipo === "victoria") {
      freq = 990;
      dur = 0.35;
    } else if (tipo === "derrota") {
      freq = 140;
      dur = 0.38;
    }

    osc.type = tipo === "error" || tipo === "derrota" ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);

    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) {
    // Si el navegador bloquea el audio, el juego continúa sin problemas
  }
}

function actualizarEstadoSonido() {
  const texto = sonidoActivo ? "ON" : "OFF";
  resumenSonido.textContent = texto;
  btnToggleSonido.textContent = texto;
  btnSonidoHud.textContent = sonidoActivo ? "🔊" : "🔇";
}

function alternarSonido() {
  sonidoActivo = !sonidoActivo;
  actualizarEstadoSonido();
}

function mostrarPantalla(pantalla) {
  pantallaInicio.classList.remove("activa");
  pantallaConfig.classList.remove("activa");
  pantallaJuego.classList.remove("activa");
  pantallaFinal.classList.remove("activa");
  pantalla.classList.add("activa");
}

function configurarParametrosDificultad() {
  if (dificultad === "Básico") {
    nivelMaximo = 2;
    aciertosPorNivel = 3;
  } else if (dificultad === "Medio") {
    nivelMaximo = 2;
    aciertosPorNivel = 3;
  } else {
    nivelMaximo = 3;
    aciertosPorNivel = 3;
  }
}

function actualizarHud() {
  hudNivel.textContent = nivel;
  hudNivelMax.textContent = nivelMaximo;
  hudAvance.textContent = `${aciertosEnNivel}/${aciertosPorNivel}`;
  hudPuntos.textContent = puntos;
  hudVidas.textContent = vidas;

  if (nivel === 1) {
    etiquetaTema.textContent = "Nivel 1 · Suma y Resta (+20 pts)";
  } else if (nivel === 2) {
    etiquetaTema.textContent = "Nivel 2 · Multiplicación y Operaciones (+40 pts)";
  } else {
    etiquetaTema.textContent = "Nivel 3 · Desafío Avanzado (+60 pts)";
  }
}

// --- GENERADOR DE OPERACIONES SEGÚN NIVEL Y DIFICULTAD ---
function generarOperacion() {
  let a = 0;
  let b = 0;
  let op = "+";
  const factorDif = dificultad === "Básico" ? 1 : dificultad === "Medio" ? 1.5 : 2;

  if (nivel === 1) {
    const ops1 = ["+", "-"];
    op = ops1[Math.floor(Math.random() * ops1.length)];
    a = Math.floor(Math.random() * 15 * factorDif) + 2;
    b = Math.floor(Math.random() * 15 * factorDif) + 1;
    if (op === "-" && b > a) [a, b] = [b, a];
    respuestaCorrecta = op === "+" ? a + b : a - b;
  } else if (nivel === 2) {
    const ops2 = ["+", "-", "*"];
    op = ops2[Math.floor(Math.random() * ops2.length)];
    if (op === "*") {
      a = Math.floor(Math.random() * 9) + 2;
      b = Math.floor(Math.random() * 9) + 2;
      respuestaCorrecta = a * b;
    } else {
      a = Math.floor(Math.random() * 30 * factorDif) + 10;
      b = Math.floor(Math.random() * 20 * factorDif) + 5;
      if (op === "-" && b > a) [a, b] = [b, a];
      respuestaCorrecta = op === "+" ? a + b : a - b;
    }
  } else {
    const ops3 = ["*", "/"];
    op = ops3[Math.floor(Math.random() * ops3.length)];
    if (op === "*") {
      a = Math.floor(Math.random() * 12) + 4;
      b = Math.floor(Math.random() * 10) + 3;
      respuestaCorrecta = a * b;
    } else {
      const cociente = Math.floor(Math.random() * 12) + 2;
      b = Math.floor(Math.random() * 9) + 2;
      a = cociente * b;
      respuestaCorrecta = cociente;
    }
  }

  textoPregunta.textContent = `¿Cuánto es ${a} ${op} ${b}?`;

  const conjunto = new Set([respuestaCorrecta]);
  while (conjunto.size < 4) {
    const ajuste = Math.floor(Math.random() * 13) - 6;
    const distractor = respuestaCorrecta + (ajuste === 0 ? 4 : ajuste);
    if (distractor >= 0) conjunto.add(distractor);
  }

  opcionesActuales = Array.from(conjunto).sort(() => Math.random() - 0.5);
  gridOpciones.innerHTML = "";

  for (let i = 0; i < opcionesActuales.length; i++) {
    const valor = opcionesActuales[i];
    const btn = document.createElement("button");
    btn.className = "btn-opcion";
    btn.textContent = `${i + 1}. ${valor}`;
    btn.addEventListener("click", () => evaluarRespuesta(valor));
    gridOpciones.appendChild(btn);
  }
}

// --- LÓGICA DE RESPUESTA, NIVELES Y FIN DE PARTIDA ---
function evaluarRespuesta(seleccion) {
  if (!juegoActivo) return;

  if (seleccion === respuestaCorrecta) {
    const ganancia = nivel * 20;
    puntos += ganancia;
    aciertosEnNivel += 1;
    aciertosTotales += 1;

    if (aciertosEnNivel >= aciertosPorNivel) {
      if (nivel < nivelMaximo) {
        nivel += 1;
        aciertosEnNivel = 0;
        reproducirSonido("nivel");
        feedback.style.color = "#fbbf24";
        feedback.textContent = `¡Excelente! Avanzaste al Nivel ${nivel} (+${ganancia} pts).`;
      } else {
        reproducirSonido("victoria");
        terminarPartida(true);
        return;
      }
    } else {
      reproducirSonido("acierto");
      feedback.style.color = "#4ade80";
      feedback.textContent = `¡Correcto! +${ganancia} puntos.`;
    }
  } else {
    vidas -= 1;
    reproducirSonido("error");
    feedback.style.color = "#f87171";
    feedback.textContent = `Incorrecto (-1 vida). La respuesta era ${respuestaCorrecta}.`;

    if (vidas <= 0) {
      vidas = 0;
      actualizarHud();
      reproducirSonido("derrota");
      terminarPartida(false);
      return;
    }
  }

  actualizarHud();
  generarOperacion();
}

function iniciarPartida() {
  configurarParametrosDificultad();
  puntos = 0;
  vidas = 3;
  nivel = 1;
  aciertosEnNivel = 0;
  aciertosTotales = 0;
  juegoActivo = true;
  feedback.textContent = "";

  actualizarHud();
  generarOperacion();
  mostrarPantalla(pantallaJuego);
  reproducirSonido("acierto");
}

function terminarPartida(gano) {
  juegoActivo = false;

  if (gano) {
    tituloFinal.textContent = "¡VICTORIA!";
    tituloFinal.style.color = "#4ade80";
    subtituloFinal.textContent = `Completaste los ${nivelMaximo} niveles en dificultad ${dificultad}.`;
  } else {
    tituloFinal.textContent = "GAME OVER";
    tituloFinal.style.color = "#f87171";
    subtituloFinal.textContent = "Te quedaste sin vidas. ¡Inténtalo otra vez!";
  }

  finalPuntos.textContent = puntos;
  finalNivel.textContent = gano ? `${nivel} (Completado)` : nivel;
  finalAciertos.textContent = aciertosTotales;
  mostrarPantalla(pantallaFinal);
}

// --- EVENTOS DE NAVEGACIÓN Y TECLADO ---
btnJugar.addEventListener("click", iniciarPartida);
btnVolverJugar.addEventListener("click", iniciarPartida);
btnIrConfig.addEventListener("click", () => mostrarPantalla(pantallaConfig));
btnVolverInicio.addEventListener("click", () => mostrarPantalla(pantallaInicio));
btnFinalInicio.addEventListener("click", () => mostrarPantalla(pantallaInicio));

btnToggleSonido.addEventListener("click", alternarSonido);
btnSonidoHud.addEventListener("click", alternarSonido);

botonesDificultad.forEach((btn) => {
  btn.addEventListener("click", () => {
    botonesDificultad.forEach((b) => b.classList.remove("activo"));
    btn.classList.add("activo");
    dificultad = btn.getAttribute("data-dif");
    resumenDificultad.textContent = dificultad;
  });
});

document.addEventListener("keydown", (e) => {
  if (!juegoActivo) return;
  const teclas = { "1": 0, "2": 1, "3": 2, "4": 3 };
  if (e.key in teclas) {
    const idx = teclas[e.key];
    if (opcionesActuales[idx] !== undefined) {
      evaluarRespuesta(opcionesActuales[idx]);
    }
  }
});