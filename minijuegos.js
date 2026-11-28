"use strict";

function classification(id, title, description, categories, cards, lesson) {
  return {
    id, title, description, type: "clasificar", categories, lesson,
    cards: cards.map(([text, category, explanation]) => ({ text, category, explanation }))
  };
}

function sequence(id, title, description, steps, lesson) {
  return { id, title, description, type: "ordenar", steps, lesson };
}

function evidenceGame(id, title, description, options, lesson) {
  return {
    id, title, description, type: "evidencias", lesson,
    options: options.map(([text, correct]) => ({ text, correct }))
  };
}

const miniGameContent = [
  {
    code: "MF0486_3",
    games: [
      classification("impacto", "Mapa de impactos", "Asocia cada incidente con la propiedad de seguridad afectada de forma más directa.", [
        "Confidencialidad", "Integridad", "Disponibilidad"
      ], [
        ["Se comparte un informe salarial con una cuenta ajena al equipo.", 0, "El informe quedó al alcance de quien carecía de autorización para leerlo."],
        ["Alguien altera el importe de una factura guardada.", 1, "La alteración cambia el dato que debía permanecer exacto."],
        ["El sistema de inventario deja de responder durante el turno.", 2, "El equipo pierde el acceso al servicio que necesita para trabajar."],
        ["Una exportación de clientes queda visible en una carpeta pública.", 0, "El impacto inmediato es que se puede leer información fuera de su ámbito."]
      ], "Identificar el impacto principal ayuda a escoger el control que reduce ese riesgo."),
      sequence("cambio-cortafuegos", "Ventana de cambio", "Ordena las acciones para aplicar un cambio de cortafuegos con una vía de recuperación.", [
        "Confirmar el alcance y los accesos que deben mantenerse.",
        "Guardar la configuración anterior y preparar una vía de reversión.",
        "Aplicar el cambio aprobado durante la ventana de trabajo.",
        "Probar el acceso permitido y el bloqueo esperado. Registrar el resultado."
      ], "Preparar la reversión antes de cambiar una regla reduce el impacto si la prueba posterior falla."),
      evidenceGame("prueba-de-copia", "La copia que sí se puede usar", "El equipo necesita comprobar que puede recuperar un archivo íntegro en menos de cuatro horas. Selecciona las evidencias que demuestran ese objetivo.", [
        ["La tarea nocturna de copia aparece en el calendario.", false],
        ["Se recuperó el archivo en un entorno de prueba y se abrió correctamente.", true],
        ["El fabricante recomienda guardar tres copias.", false],
        ["La restauración se cronometró y finalizó en 45 minutos.", true],
        ["La carpeta de copias ocupa 24 GB.", false]
      ], "Una restauración probada aporta evidencia de uso real y permite medir el tiempo de recuperación.")
    ]
  },
  {
    code: "MF0487_3",
    games: [
      classification("mesa-auditoria", "Hecho, criterio o hipótesis", "Clasifica cada entrada de las notas de auditoría según el papel que cumple en un hallazgo.", [
        "Criterio", "Observación", "Hipótesis"
      ], [
        ["La política exige que el panel solo acepte conexiones de gestión.", 0, "La política establece el requisito con el que se compara el resultado."],
        ["La prueba autorizada desde la red de invitados abrió el panel.", 1, "Es un resultado registrado de una comprobación concreta."],
        ["Una regla temporal pudo haber quedado activa durante el cambio.", 2, "Es una explicación posible que se debe contrastar con el historial."],
        ["El registro de accesos muestra tres conexiones de gestión permitidas.", 1, "El registro documenta eventos que se observaron."]
      ], "Separar el criterio, el resultado y la hipótesis evita presentar suposiciones como hechos."),
      sequence("ciclo-auditoria", "Del alcance al cierre", "Ordena el trabajo de una revisión interna, desde el acuerdo inicial hasta la comprobación de la mejora.", [
        "Acordar los activos y las acciones permitidas.",
        "Identificar el criterio y planificar las comprobaciones.",
        "Recoger evidencias y comunicar el hallazgo con una propuesta de mejora.",
        "Repetir la comprobación tras aplicar la corrección."
      ], "La prueba de cierre debe poder relacionarse con el criterio y las evidencias que motivaron el hallazgo."),
      evidenceGame("cierre-del-hallazgo", "El cierre del hallazgo", "El panel de gestión debe admitir a los administradores y bloquear a invitados. Selecciona las pruebas que comprueban ambos resultados tras la corrección.", [
        ["Desde gestión, una cuenta autorizada pudo abrir el panel.", true],
        ["La regla tiene un nombre más descriptivo.", false],
        ["La misma conexión desde invitados quedó bloqueada.", true],
        ["El responsable recibió la fecha prevista del cambio.", false],
        ["El informe de la semana pasada menciona el problema.", false]
      ], "La prueba de un acceso permitido y otra de uno denegado comprueban la función del control desde ambos lados.")
    ]
  },
  {
    code: "MF0488_3",
    games: [
      classification("triaje-de-alertas", "Turno de triaje", "Clasifica el estado de cada caso a partir de la evidencia que tienes en ese momento.", [
        "Actividad prevista", "Investigar", "Incidente confirmado"
      ], [
        ["El aumento de escrituras coincide con la copia programada y con su registro.", 0, "Dos fuentes coinciden con una tarea prevista."],
        ["Una alerta aislada marca un proceso desconocido y no hay más datos.", 1, "Hace falta contrastar la alerta con otras fuentes y con el contexto del equipo."],
        ["El proveedor confirma que no hizo un cambio que aparece aplicado con su cuenta.", 2, "La evidencia confirma un cambio no autorizado que requiere respuesta."],
        ["Un inicio de sesión fuera de horario carece de confirmación de la persona responsable.", 1, "El horario atípico es un indicio. Conviene verificar si el acceso estaba autorizado."]
      ], "El triaje decide la respuesta según la evidencia, el impacto y la actividad en curso."),
      sequence("incidente-en-curso", "Contén, conserva y recupera", "Un equipo sigue cambiando archivos sin autorización. Ordena las acciones del procedimiento para limitar el impacto y recuperar el servicio.", [
        "Confirmar qué equipo y recurso están afectados.",
        "Aislar el equipo según el procedimiento y escalar al equipo de respuesta.",
        "Preservar los registros y documentar su recogida.",
        "Validar una fuente limpia y comprobar el servicio tras restaurar."
      ], "Contener la actividad en curso limita el impacto. La evidencia y las pruebas de restauración apoyan la recuperación."),
      evidenceGame("entrega-de-incidente", "Parte de incidente", "Vas a entregar el incidente al siguiente turno. Elige los datos observados que permiten continuar la investigación.", [
        ["Hora con zona, activo afectado y evento confirmado.", true],
        ["Opinión sobre la persona que probablemente lo causó.", false],
        ["Acción de contención ejecutada y punto pendiente de comprobar.", true],
        ["Nombre del producto que emitió más alertas el mes pasado.", false],
        ["Una hipótesis presentada como atribución definitiva.", false]
      ], "Una entrega útil comunica hechos, acciones y trabajo pendiente con suficiente contexto para continuar.")
    ]
  },
  {
    code: "MF0489_3",
    games: [
      classification("piezas-cripto", "Banco de criptografía", "Elige el mecanismo que resuelve la necesidad principal de cada equipo.", [
        "Cifrado", "Hash", "Firma digital"
      ], [
        ["Se quiere proteger el contenido de un disco extraíble si se pierde.", 0, "El cifrado limita la lectura de los datos sin la clave."],
        ["Hay que comparar una descarga con un resumen publicado por una fuente de confianza.", 1, "El hash permite comprobar si los datos coinciden con la referencia."],
        ["Un tercero debe verificar qué clave autorizada avaló un documento.", 2, "La firma vincula el documento a la clave privada correspondiente."],
        ["Dos equipos necesitan enviar información que terceros en la red no puedan leer.", 0, "La protección de la confidencialidad del tráfico se logra con cifrado."]
      ], "Cada mecanismo aporta propiedades distintas. En un protocolo seguro suelen combinarse."),
      sequence("relevo-certificado", "Relevo de certificado", "Ordena un cambio de certificado para conservar la identidad del portal y poder verificarlo después.", [
        "Confirmar el nombre que usan los clientes y la política de confianza.",
        "Preparar un certificado vigente para ese nombre y una vía de reversión.",
        "Activar el certificado y su cadena en el entorno del portal.",
        "Verificar nombre, vigencia y cadena desde un cliente representativo."
      ], "La validación desde el cliente comprueba lo que efectivamente se presenta en la conexión."),
      evidenceGame("identidad-https", "Credenciales del portal", "Selecciona las tres comprobaciones que debe superar el certificado que recibe el cliente HTTPS.", [
        ["El certificado cubre el nombre solicitado por el cliente.", true],
        ["El portal tarda menos de un segundo en cargar.", false],
        ["El certificado está dentro de su periodo de vigencia.", true],
        ["El administrador está conectado a la misma red que el cliente.", false],
        ["La cadena acaba en un ancla en la que confía el cliente.", true]
      ], "Verificar la identidad requiere comprobar tanto el nombre como la vigencia y la confianza en la cadena.")
    ]
  },
  {
    code: "MF0490_3",
    games: [
      classification("mapa-red", "Central de servicios", "Asigna cada necesidad al servicio de red que resuelve ese problema.", [
        "DNS", "DHCP", "NTP"
      ], [
        ["Un cliente necesita la dirección del servidor al que corresponde un nombre.", 0, "DNS permite resolver nombres en datos como direcciones IP."],
        ["Un equipo recién conectado necesita dirección, máscara y puerta de enlace.", 1, "DHCP asigna parámetros de red a clientes de forma automática."],
        ["Los registros de dos servidores muestran marcas horarias difíciles de comparar.", 2, "NTP ayuda a sincronizar los relojes de los servidores."],
        ["Tras cambiar la dirección de un servicio, su nombre debe apuntar a la nueva dirección.", 0, "La información del nombre y su destino se mantiene en DNS."]
      ], "Separar resolución, direccionamiento y hora acorta el diagnóstico de problemas de red."),
      sequence("servicio-degradado", "Vuelve al nivel normal", "Ordena una intervención reversible para diagnosticar y comprobar un servicio degradado.", [
        "Reproducir la operación desde un cliente de prueba y medir el fallo.",
        "Cruzar sus métricas con los registros y los cambios recientes.",
        "Aplicar una intervención aprobada con reversión preparada.",
        "Repetir la operación y comparar latencia, errores y disponibilidad."
      ], "Medir la misma operación antes y después ayuda a verificar el efecto de la intervención."),
      evidenceGame("disco-casi-lleno", "¿Quién se come el disco?", "El portal falla al guardar. Selecciona las dos señales que respaldan directamente un problema de escritura por falta de espacio.", [
        ["El proceso web aparece activo.", false],
        ["El volumen usado por los registros está al 99 %.", true],
        ["Hay errores «sin espacio» al escribir en ese volumen.", true],
        ["El certificado tiene otros cuatro meses de vigencia.", false],
        ["El logotipo del portal se carga correctamente.", false]
      ], "La medida del volumen y el error en el mismo recurso justifican investigar la capacidad de almacenamiento.")
    ]
  }
];

const miniGames = (() => {
  const scorePerGame = 60;
  const allGames = miniGameContent.flatMap(area => area.games);
  const gamesById = new Map(miniGameContent.flatMap(area => area.games.map(game => [game.id, { game, area }])));
  const typeLabels = { clasificar: "Clasificación", ordenar: "Secuencia", evidencias: "Selección de evidencias" };
  const typeIcons = { clasificar: "layers", ordenar: "activity", evidencias: "search" };
  let attempts;
  let recorded = {};

  function count(records) {
    return allGames.filter(game => Number.isInteger(records[game.id])).length;
  }

  function stats(records) {
    const completed = count(records);
    return { completed, total: allGames.length, xp: completed * scorePerGame };
  }

  function groupName(area) {
    return modules.find(module => module.code === area.code).short;
  }

  function card(game, records) {
    const result = records[game.id];
    const finished = Number.isInteger(result);
    return '<article class="card mini-game-card"><div class="card-top"><span class="emblem ' +
      (finished ? 'lime' : 'blue') + '">' + icon(typeIcons[game.type]) + '</span>' +
      (finished ? pill("Mejor " + result + " %", "success") : pill("60 XP")) +
      '</div><p class="topic-label">' + typeLabels[game.type] + '</p><h3>' + escapeHtml(game.title) +
      '</h3><p class="muted">' + escapeHtml(game.description) + '</p><a class="button secondary full" href="#minijuegos/' +
      game.id + (finished ? '/repetir' : '') + '" aria-label="' + (finished ? "Repetir " : "Jugar a ") + escapeHtml(game.title) + '">' +
      (finished ? "Jugar de nuevo" : "Jugar") + '</a></article>';
  }

  function groupCards(area, records) {
    return '<div class="module-grid mini-game-grid">' + area.games.map(game => card(game, records)).join("") + '</div>';
  }

  function moduleSection(module, records) {
    const area = miniGameContent.find(item => item.code === module.code);
    return '<section class="mini-game-module"><div class="section-head"><div><h2>Minijuegos del módulo</h2></div></div>' +
      groupCards(area, records) + '</section>';
  }

  function catalogue(records) {
    const { completed, total } = stats(records);
    return header("Práctica interactiva", "Minijuegos", "Clasifica situaciones, ordena intervenciones y selecciona evidencias en los cinco itinerarios.") +
      '<section class="card tracking mini-game-tracking"><div><h2>Tu avance</h2><p>' + completed + ' de ' + total +
      ' minijuegos completados</p></div><div class="xp-tag">60 XP por primer cierre</div>' +
      bar(Math.round(completed / total * 100), "Avance de minijuegos") + '</section>' +
      miniGameContent.map(area => '<section class="mini-game-module"><div class="section-head"><h2>' + escapeHtml(groupName(area)) +
        '</h2></div>' + groupCards(area, records) + '</section>').join("");
  }

  function begin(game, resume = false) {
    const order = game.type === "ordenar" ? shuffled(game.steps.map((_, index) => index)) : [];
    if (order.length > 1 && order.every((step, index) => step === index)) order.push(order.shift());
    const previous = recorded[game.id];
    attempts = {
      id: game.id, index: 0, mistakes: 0, queue: [], selected: [], order,
      note: "", correct: false, done: resume && Number.isInteger(previous),
      score: previous, earned: false
    };
  }

  function button(action, label, id, extra = "") {
    const value = id === undefined ? "" : ' data-game-' + action + '="' + id + '" value="' + id + '"';
    return '<button class="button secondary" type="button" data-game-action="' + action + '"' + value + extra +
      ">" + escapeHtml(label) + "</button>";
  }

  function feedback() {
    return '<p id="game-feedback" class="game-feedback ' + (attempts.correct ? "success-text" : "review-text") +
      '" aria-live="polite" tabindex="-1">' + escapeHtml(attempts.note) + '</p>';
  }

  function classifyBoard(game) {
    const item = game.cards[attempts.index];
    return '<p class="eyebrow">Ficha ' + (attempts.index + 1) + ' de ' + game.cards.length +
      '</p><h2 class="game-prompt">' + escapeHtml(item.text) + '</h2>' + feedback() +
      '<div class="game-categories">' + game.categories.map((label, index) =>
        button("category", label, index, attempts.correct ? " disabled" : "")
      ).join("") + '</div>' + (attempts.correct ? '<div class="game-actions">' +
        '<button class="button primary" type="button" data-game-action="next">Siguiente ficha</button></div>' : "");
  }

  function orderBoard(game) {
    const queue = attempts.queue;
    const ready = queue.length === game.steps.length;
    return '<div class="game-order"><div><h2>Acciones disponibles</h2><div class="game-steps">' +
      attempts.order.map(index => button("step", game.steps[index], index, queue.includes(index) ? " hidden" : "")).join("") +
      (ready ? '<p class="muted">Has colocado todas las acciones.</p>' : "") +
      '</div></div><div><h2>Tu secuencia</h2>' +
      (queue.length ? '<ol class="game-queue">' + queue.map(index => '<li>' + button("remove", game.steps[index], index,
        ' aria-label="Quitar: ' + escapeHtml(game.steps[index]) + '"') + "</li>").join("") + "</ol>" :
        '<p class="muted game-empty">Pulsa una acción para añadirla.</p>') +
      '</div></div>' + feedback() +
      '<div class="game-actions"><button class="button secondary" type="button" data-game-action="clear-order"' +
      (!queue.length ? ' disabled' : '') + '>Vaciar orden</button><button class="button primary" type="button" data-game-action="check-order"' +
      (!ready ? ' disabled' : '') + '>Comprobar orden</button></div>';
  }

  function evidenceBoard(game) {
    const selected = attempts.selected;
    const expected = game.options.filter(option => option.correct).length;
    return '<p class="eyebrow">' + selected.length + ' de ' + expected + ' evidencias seleccionadas</p>' +
      '<div class="game-clues">' + game.options.map((option, index) => button("clue", option.text, index,
        ' aria-pressed="' + selected.includes(index) + '"')).join("") + '</div>' + feedback() +
      '<div class="game-actions"><button class="button primary" type="button" data-game-action="check-evidence"' +
      (selected.length !== expected ? ' disabled' : '') + '>Comprobar selección</button></div>';
  }

  function result(game, area) {
    return breadcrumb("Minijuegos", "#minijuegos", groupName(area)) +
      '<section class="card results mini-game-result"><span class="emblem lime">' + icon("trophy") + '</span><div>' +
      '<p class="eyebrow">' + escapeHtml(game.title) + '</p><h1>Minijuego completado</h1><p>' + escapeHtml(game.lesson) +
      '</p></div><p class="score game-score"><strong>' + attempts.score + ' %</strong><span>' +
      (attempts.earned ? "Ganaste 60 XP" : "Mejor puntuación " + recorded[game.id] + " %") +
      '</span></p><div class="actions"><button class="button primary" type="button" data-game-action="retry">Volver a jugar</button>' +
      '<a href="#minijuegos" class="button secondary">Ver minijuegos</a></div></section>';
  }

  function view(id, variant, records) {
    recorded = records;
    const item = gamesById.get(id);
    if (!item) return catalogue(records);
    const { game, area } = item;
    if (variant === "repetir") {
      begin(game);
      history.replaceState(history.state, "", "#minijuegos/" + game.id);
    } else if (attempts?.id !== id) begin(game, true);
    if (attempts.done) return result(game, area);
    const board = game.type === "clasificar" ? classifyBoard(game) : game.type === "ordenar" ? orderBoard(game) : evidenceBoard(game);
    const directions = game.type === "ordenar" ? "Pulsa las acciones en el orden que aplicarías. Pulsa una acción colocada para quitarla." :
      game.type === "evidencias" ? "Marca las fichas que apoyan la decisión y comprueba tu selección." : "Elige una categoría para cada ficha.";
    return breadcrumb("Minijuegos", "#minijuegos", groupName(area)) +
      header(typeLabels[game.type], escapeHtml(game.title), escapeHtml(game.description)) +
      '<section class="card mini-game-board"><div class="game-instructions"><p>' + directions +
      '</p><span class="xp-tag">' + (Number.isInteger(records[game.id]) ? "Repaso" : "+60 XP al completar") +
      '</span></div>' + board + "</section>";
  }

  function finish(game, save, render) {
    attempts.done = true;
    attempts.score = Math.max(20, 100 - attempts.mistakes * 15);
    attempts.earned = !Number.isInteger(recorded[game.id]);
    recorded[game.id] = Math.max(recorded[game.id] ?? 0, attempts.score);
    save();
    render("main");
    document.querySelector(".mini-game-result").scrollIntoView({ block: "nearest" });
  }

  function mistake(note, render) {
    attempts.mistakes++;
    attempts.correct = false;
    attempts.note = note;
    render("#game-feedback");
  }

  function handleAction(event, save, render) {
    const target = event.target.closest("[data-game-action]");
    if (!target || !attempts) return false;
    const game = gamesById.get(attempts.id).game;
    const value = Number(target.value);
    switch (target.dataset.gameAction) {
      case "retry":
        begin(game);
        render("main");
        break;
      case "category": {
        if (attempts.correct) break;
        const item = game.cards[attempts.index];
        if (value !== item.category) {
          mistake("Revisa qué propiedad o categoría describe el hecho principal.", render);
        } else if (attempts.index === game.cards.length - 1) {
          finish(game, save, render);
        } else {
          attempts.correct = true;
          attempts.note = item.explanation;
          render('[data-game-action="next"]');
        }
        break;
      }
      case "next":
        if (!attempts.correct) break;
        attempts.index++;
        attempts.correct = false;
        attempts.note = "";
        render("[data-game-category]");
        break;
      case "step":
        if (!attempts.queue.includes(value)) attempts.queue.push(value);
        attempts.note = "";
        render(attempts.queue.length === game.steps.length ? '[data-game-action="check-order"]' : '[data-game-step]:not([hidden])');
        break;
      case "remove":
        attempts.queue = attempts.queue.filter(index => index !== value);
        attempts.note = "";
        render('[data-game-step="' + value + '"]');
        break;
      case "clear-order":
        attempts.queue = [];
        attempts.note = "";
        render("[data-game-step]");
        break;
      case "check-order": {
        if (attempts.queue.length !== game.steps.length) break;
        const wrong = attempts.queue.findIndex((step, index) => step !== index);
        if (wrong === -1) finish(game, save, render);
        else mistake("Revisa el paso " + (wrong + 1) + ". Piensa qué evidencia o preparación necesitas antes de esa acción.", render);
        break;
      }
      case "clue":
        attempts.selected = attempts.selected.includes(value) ?
          attempts.selected.filter(index => index !== value) : [...attempts.selected, value];
        attempts.note = "";
        render('[data-game-clue="' + value + '"]');
        break;
      case "check-evidence":
        if (attempts.selected.length !== game.options.filter(option => option.correct).length) break;
        if (attempts.selected.every(index => game.options[index].correct)) finish(game, save, render);
        else mistake("Revisa qué fichas demuestran directamente lo que pide la decisión.", render);
        break;
      default:
        return false;
    }
    return true;
  }

  function describe(id) {
    return JSON.stringify(attempts?.id === id && attempts ? {
      scene: "minijuego", id: attempts.id, ficha: attempts.index + 1, fallos: attempts.mistakes,
      secuencia: attempts.queue, seleccion: attempts.selected, resultado: attempts.done ? attempts.score : null,
      aviso: attempts.note
    } : { scene: "catálogo de minijuegos" });
  }

  return { stats, moduleSection, view, handleAction, describe };
})();
