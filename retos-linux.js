"use strict";

const linuxLab = (() => {
  const officialUrl = "https://overthewire.org/wargames/bandit/";
  const homeDir = "/home/alumno";
  const approvedHash = "ad4c57910b041c8eb16eccc2fc1dccc4d01c5b5ff5d32451d86ff65465494f94";
  const otherHash = "3d39daf84efa264cb260553d2018a349d17dafab96d169174f5cf547a60c2408";

  function file(text, mode = "-rw-r--r--", hash = "") {
    return { text, mode, hash };
  }

  const levels = [
    {
      title: "Localiza el parte de turno",
      task: "El equipo de guardia ha dejado un parte en tu carpeta inicial. Encuentra el identificador del turno.",
      question: "¿Qué identificador aparece en el parte?",
      hints: ["pwd indica dónde estás y ls muestra los archivos de esa carpeta.", "Usa cat turno.txt para leer el parte."],
      answer: "LUNA-19",
      explanation: "pwd te situó en el sistema de archivos. ls y cat te permitieron localizar y leer el parte.",
      files: { "/home/alumno/turno.txt": file("Parte de guardia\nIdentificador: LUNA-19\nEstado: revisión pendiente\n") }
    },
    {
      title: "Consulta el inventario",
      task: "El equipo de copias aparece en el inventario. Entra en su carpeta para localizar el nombre del servidor.",
      question: "¿Cómo se llama el servidor de copias?",
      hints: ["Puedes entrar en una carpeta con cd, y volver al directorio anterior con cd ..", "Usa cd inventario, luego ls y cat equipos.txt."],
      answer: "bkp-02",
      explanation: "cd cambia tu directorio de trabajo. Las rutas relativas se interpretan desde ese directorio.",
      files: {
        "/home/alumno/turno.txt": file("El inventario de equipos está en la carpeta inventario.\n"),
        "/home/alumno/inventario/equipos.txt": file("proxy-04    Pasarela\nbkp-02      Servidor de copias\nweb-06      Portal interno\n")
      }
    },
    {
      title: "Interpreta los permisos",
      task: "Revisa quién puede leer la política interna. Usa el listado detallado de la carpeta auditoria.",
      question: "¿Qué permisos tiene politica.txt en octal? Escribe tres dígitos.",
      hints: ["ls -l auditoria muestra el modo de cada archivo.", "Ignora el primer carácter del modo. Para cada grupo de tres posiciones, suma 4 por lectura (r), 2 por escritura (w) y 1 por ejecución (x)."],
      answer: "640",
      explanation: "En -rw-r-----, el propietario tiene lectura y escritura (6), el grupo solo lectura (4) y el resto ningún permiso (0).",
      files: {
        "/home/alumno/auditoria/politica.txt": file("Documento de ejemplo para revisar permisos.\n", "-rw-r-----"),
        "/home/alumno/auditoria/resumen.txt": file("Resumen disponible para todo el equipo.\n")
      }
    },
    {
      title: "Filtra un registro de acceso",
      task: "Hay dos accesos denegados en el registro de la mañana. Filtra el registro y compara las cuentas.",
      question: "¿Qué cuenta aparece en los dos accesos denegados?",
      hints: ["grep selecciona las líneas que contienen un texto.", "Prueba grep DENEGADO auth.log."],
      answer: "soporte",
      explanation: "grep conservó las dos líneas con DENEGADO y dejó fuera los accesos permitidos, lo que facilita comparar sus campos.",
      files: { "/home/alumno/auth.log": file("08:02 PERMITIDO ana\n08:06 DENEGADO soporte\n08:08 PERMITIDO guardia\n08:11 DENEGADO soporte\n08:19 PERMITIDO ana\n") }
    },
    {
      title: "Agrupa alertas repetidas",
      task: "Cada línea de alertas.txt corresponde a un aviso. Cuenta cuántos avisos corresponden al servicio copias.",
      question: "¿Cuántas alertas corresponden a copias?",
      hints: ["sort coloca juntas las líneas iguales. La barra vertical pasa el resultado al comando siguiente.", "Prueba sort alertas.txt | uniq -c para obtener el recuento de cada servicio."],
      answer: "3",
      explanation: "uniq agrupa repeticiones consecutivas. Ordenar primero permite reunir todas las líneas de un mismo servicio.",
      files: { "/home/alumno/alertas.txt": file("red\ncopias\nportal\ncopias\nred\ncopias\n") }
    },
    {
      title: "Comprueba una copia con SHA-256",
      task: "El equipo ha dejado dos copias de una configuración y el hash de referencia. Identifica qué copia coincide.",
      question: "¿Qué archivo coincide con el hash de referencia? Incluye la extensión.",
      hints: ["Lee referencia.sha256 con cat. Después calcula los hashes de las dos copias.", "Usa sha256sum copia-a.conf copia-b.conf y compara el hash completo."],
      answer: "copia-b.conf",
      explanation: "La copia B produce el hash de referencia. Un hash de confianza permite comprobar si una copia coincide byte a byte con la original.",
      files: {
        "/home/alumno/referencia.sha256": file(approvedHash + "\n"),
        "/home/alumno/copia-a.conf": file("modo=prueba\n", "-rw-r--r--", otherHash),
        "/home/alumno/copia-b.conf": file("modo=seguro\n", "-rw-r--r--", approvedHash)
      }
    },
    {
      title: "Revisa una política de SSH",
      task: "El equipo de sistemas te ha facilitado un extracto de la configuración de su servidor. Identifica el grupo autorizado para iniciar sesión.",
      question: "¿Qué grupo figura en la directiva AllowGroups?",
      hints: ["Puedes leer la configuración completa con cat o filtrar la línea que te interesa con grep.", "Prueba grep AllowGroups sshd_config."],
      answer: "guardia",
      explanation: "AllowGroups limita el acceso a las cuentas de los grupos indicados. En el extracto, guardia es el único grupo de la lista.",
      files: { "/home/alumno/sshd_config": file("Port 2244\nPermitRootLogin no\nPasswordAuthentication no\nAllowGroups guardia\n") }
    },
    {
      title: "Abre una sesión SSH simulada",
      task: "Usa los datos de acceso.txt para abrir la sesión del bastión simulado. Allí encontrarás el resultado del último control de guardia.",
      question: "¿Qué estado indica el parte del bastión?",
      hints: ["Lee acceso.txt. En la conexión simulada, -p indica el puerto y usuario@servidor identifica el destino.", "Tras conectar, usa ls y cat control.txt. exit vuelve a la terminal local."],
      answer: "REVISION-OK",
      explanation: "El usuario, el servidor y el puerto identifican la conexión esperada. En esta simulación, el indicador de la terminal cambia al entrar y al salir.",
      files: { "/home/alumno/acceso.txt": file("Usuario: guardia\nServidor: nodo.example\nPuerto: 2244\n") },
      remote: {
        destination: "guardia@nodo.example", port: "2244", home: "/home/guardia",
        files: { "/home/guardia/control.txt": file("Control de guardia\nEstado: REVISION-OK\n") }
      }
    },
    ...guardiaLab.levels,
    ...operationsLab.levels,
    ...specialistLab.levels
  ];

  const help = [
    "pwd                     Muestra la carpeta actual",
    "ls [-a] [-l] [RUTA]      Lista archivos y permisos",
    "cd [CARPETA]             Cambia de carpeta",
    "cat ARCHIVO…             Lee uno o más archivos",
    "grep [-i] TEXTO [ARCHIVO]  Filtra por texto literal",
    "sort [ARCHIVO]           Ordena líneas",
    "uniq [-c] [ARCHIVO]      Agrupa líneas consecutivas",
    "sha256sum ARCHIVO…       Muestra el hash de las copias del reto",
    "ssh -p PUERTO NOMBRE@HOST  Abre la sesión simulada del reto 8",
    "exit                    Sale de la sesión simulada",
    "clear                   Limpia la pantalla",
    "sort ARCHIVO | uniq -c   Ejemplo de encadenamiento"
  ].join("\n");

  let state;
  let completed = {};

  function isDone(index) {
    return completed[index + 1] === true;
  }

  function completedCount(records) {
    return levels.filter((_, index) => records[index + 1] === true).length;
  }

  function nextIndex() {
    const next = levels.findIndex((_, index) => !isDone(index));
    return next < 0 ? levels.length - 1 : next;
  }

  function newState(index, review = false) {
    return {
      index, review, reviewFinished: false, scenario: levels[index].build?.(review),
      cwd: homeDir, remote: false, output: [], history: [], historyCursor: 0,
      message: "Escribe help para ver los comandos disponibles."
    };
  }

  function resolvePath(path) {
    const absolute = path === "~" || path.startsWith("~/") ? currentHome() + path.slice(1) :
      path.startsWith("/") ? path : state.cwd + "/" + path;
    const parts = [];
    for (const piece of absolute.split("/")) {
      if (piece === "..") parts.pop();
      else if (piece && piece !== ".") parts.push(piece);
    }
    return "/" + parts.join("/");
  }

  function currentHome() {
    return state.remote ? levels[state.index].remote.home : homeDir;
  }

  function currentFiles() {
    const level = levels[state.index];
    return state.remote ? level.remote.files : state.scenario?.files ?? level.files;
  }

  function getFile(path) {
    return currentFiles()[resolvePath(path)];
  }

  function directoryNames(path) {
    const prefix = path === "/" ? "/" : path + "/";
    return [...new Set(Object.keys(currentFiles()).filter(item => item.startsWith(prefix)).map(item => item.slice(prefix.length).split("/")[0]))];
  }

  function splitCommands(line) {
    const groups = [[]];
    let end = 0;
    for (const match of line.matchAll(/"([^"]*)"|'([^']*)'|([^\s"'|]+)|(\|)/g)) {
      if (line.slice(end, match.index).trim()) throw new Error("Revisa que las comillas estén cerradas.");
      if (match[4]) groups.push([]);
      else groups.at(-1).push(match[1] ?? match[2] ?? match[3]);
      end = match.index + match[0].length;
    }
    if (line.slice(end).trim() || groups.some(group => !group.length)) throw new Error("Revisa las comillas y la barra vertical.");
    return groups;
  }

  function textLines(text) {
    return text ? text.replace(/\n$/, "").split("\n") : [];
  }

  function inputText(args, stdin, usage) {
    if (args.length > 1 || (!args.length && stdin === undefined)) throw new Error("Uso: " + usage);
    if (!args.length) return stdin;
    const path = resolvePath(args[0]);
    const entry = currentFiles()[path];
    if (!entry) throw new Error("Archivo no encontrado: " + args[0] + ". Comprueba dónde estás con pwd y revisa el nombre con ls.");
    state.scenario?.observe(path);
    return entry.text;
  }

  function listFiles(args) {
    const flags = args.filter(part => part.startsWith("-"));
    const targets = args.filter(part => !part.startsWith("-"));
    if (flags.some(flag => !/^-[al]+$/.test(flag)) || targets.length > 1) throw new Error("Uso: ls [-a] [-l] [RUTA]");
    const options = flags.join("");
    const target = resolvePath(targets[0] ?? ".");
    const files = currentFiles();
    const entries = directoryNames(target);
    const items = files[target] ? [target.split("/").at(-1)] : entries;
    if (!items.length) throw new Error("Ruta no encontrada: " + (targets[0] ?? "."));
    return items.sort().filter(name => options.includes("a") || !name.startsWith(".")).map(name => {
      const entry = files[target] ?? files[(target === "/" ? "" : target) + "/" + name];
      return options.includes("l") ? (entry?.mode ?? "drwxr-xr-x") + "  " + name + (entry ? "" : "/") : name + (entry ? "" : "/");
    }).join("\n");
  }

  function searchLines(args, stdin) {
    const ignoreCase = args[0] === "-i";
    const words = ignoreCase ? args.slice(1) : args;
    if (!words.length) throw new Error("Uso: grep [-i] TEXTO [ARCHIVO]");
    const needle = ignoreCase ? words[0].toLowerCase() : words[0];
    const lines = textLines(inputText(words.slice(1), stdin, "grep [-i] TEXTO [ARCHIVO]"));
    return lines.filter(line => (ignoreCase ? line.toLowerCase() : line).includes(needle)).join("\n");
  }

  function groupLines(args, stdin) {
    const countRequested = args[0] === "-c";
    const lines = textLines(inputText(countRequested ? args.slice(1) : args, stdin, "uniq [-c] [ARCHIVO]"));
    const groups = [];
    for (const line of lines) {
      const previous = groups.at(-1);
      if (previous?.line === line) previous.count++;
      else groups.push({ line, count: 1 });
    }
    return groups.map(item => countRequested ? String(item.count).padStart(4) + " " + item.line : item.line).join("\n");
  }

  function startRemote(args) {
    const remote = levels[state.index].remote;
    if (!remote || state.remote) throw new Error("La sesión SSH simulada está disponible en el reto 8 desde la terminal local.");
    if (args.length !== 3 || args[0] !== "-p" || args[1] !== remote.port || args[2] !== remote.destination) {
      throw new Error("El destino o puerto no coincide con el escenario. Revisa acceso.txt.");
    }
    state.remote = true;
    state.cwd = remote.home;
    return "Sesión simulada iniciada en " + remote.destination + ".";
  }

  function run([command, ...args], stdin) {
    const scenario = state.scenario;
    if (scenario?.commands && Object.hasOwn(scenario.commands, command)) {
      return scenario.commands[command](args, resolvePath);
    }
    switch (command) {
      case "help": return scenario?.help ? help + "\n\n" + guardiaLab.helpNote + "\n" + scenario.help.join("\n") : help;
      case "pwd": return state.cwd;
      case "ls": return listFiles(args);
      case "cd": {
        const target = resolvePath(args[0] ?? "~");
        if (args.length > 1 || !directoryNames(target).length) throw new Error("Carpeta no encontrada: " + (args[0] ?? "~") + ". Usa pwd y ls para orientarte.");
        state.cwd = target;
        return "";
      }
      case "cat":
        if (!args.length) throw new Error("Uso: cat ARCHIVO…");
        return args.map(path => inputText([path], undefined, "cat ARCHIVO…")).join("").replace(/\n$/, "");
      case "grep": return searchLines(args, stdin);
      case "sort": return textLines(inputText(args, stdin, "sort [ARCHIVO]")).sort().join("\n");
      case "uniq": return groupLines(args, stdin);
      case "sha256sum":
        if (!args.length) throw new Error("Uso: sha256sum ARCHIVO…");
        return args.map(path => {
          const entry = getFile(path);
          if (!entry?.hash) throw new Error("Hash disponible para los archivos de copia del reto: " + path);
          return entry.hash + "  " + path;
        }).join("\n");
      case "ssh": return startRemote(args);
      case "exit":
        if (!state.remote) throw new Error("Estás en la terminal local del reto.");
        state.remote = false;
        state.cwd = homeDir;
        return "Sesión simulada cerrada.";
      default: throw new Error("Comando no disponible: " + command + ". Escribe help para consultar la lista.");
    }
  }

  function promptText() {
    return (state.remote ? "guardia@nodo" : "alumno@aula") + ":" + state.cwd + " $";
  }

  function runLine(line) {
    if (line === "clear") {
      state.output = [];
      state.message = "";
      return;
    }
    const entry = { prompt: promptText(), line, result: "", error: false };
    try {
      const groups = splitCommands(line);
      if (groups.length > 1 && groups.some(([command]) => !["cat", "grep", "sort", "uniq", "sha256sum"].includes(command))) {
        throw new Error("Esta terminal permite encadenar cat, grep, sort, uniq y sha256sum.");
      }
      entry.result = groups.reduce((stdin, group) => run(group, stdin), undefined);
    } catch (error) {
      entry.result = error.message;
      entry.error = true;
    }
    state.output = [...state.output.slice(-29), entry];
  }

  function transcript() {
    const lead = state.message ? '<p class="terminal-welcome">' + escapeHtml(state.message) + "</p>" : "";
    return lead + state.output.map(entry => '<div class="terminal-entry"><p><span>' + escapeHtml(entry.prompt) + "</span> " +
      escapeHtml(entry.line) + "</p>" + (entry.result ? '<pre' + (entry.error ? ' class="terminal-error"' : "") + ">" +
        escapeHtml(entry.result) + "</pre>" : "") + "</div>").join("");
  }

  function updateTerminal() {
    const output = document.querySelector("#terminal-log");
    output.innerHTML = transcript();
    output.scrollTop = output.scrollHeight;
    document.querySelector("#terminal-prompt").textContent = promptText();
    const checklist = document.querySelector("#guard-checklist");
    if (checklist) checklist.innerHTML = guardiaLab.checklist(state.scenario);
  }

  const groups = [
    { title: "Fundamentos", from: 0, to: 8 },
    { title: "Casos de guardia", from: 8, to: 13 },
    { title: "Operaciones", from: 13, to: 19 },
    { title: "Especialización", from: 19, to: levels.length }
  ];

  const reviewPoints = 25;

  function rewardFor(index) {
    return index < 8 ? 45 : index < 13 ? 80 : index < 19 ? 100 : 125;
  }

  function reviewCredited(records, id) {
    return records["repaso/" + id] === true || Array.isArray(records["ticket/" + id + "/repaso"]);
  }

  function stats(records) {
    let xp = 0;
    let reviews = 0;
    const solved = groups.map(group => {
      let count = 0;
      for (let index = group.from; index < group.to; index++) {
        const id = index + 1;
        if (records[id] === true) {
          count++;
          xp += rewardFor(index);
          if (levels[index].build && reviewCredited(records, id)) {
            xp += reviewPoints;
            reviews++;
          }
        }
      }
      return count;
    });
    const next = levels.findIndex((_, index) => records[index + 1] !== true);
    return { xp, reviews, solved, total: levels.length, next: next + 1 };
  }

  function levelLinks(index, group) {
    return levels.slice(group.from, group.to).map((level, offset) => {
      const position = group.from + offset;
      const open = position <= nextIndex() || isDone(position);
      const current = index === position;
      const label = '<span class="level-number">' + (position + 1) + "</span><span>" + level.title + "</span>" +
        (isDone(position) ? '<span class="level-done"><span class="visually-hidden">Resuelto</span>' + icon("check") + "</span>" :
          open ? "" : '<span class="level-locked"><span class="visually-hidden">Bloqueado</span>' + icon("lock") + "</span>");
      return "<li>" + (open ? '<a href="#bandit/' + (position + 1) + '"' + (current ? ' aria-current="step"' : "") + ">" + label + "</a>" :
        '<span class="locked-level">' + label + "</span>") + "</li>";
    }).join("");
  }

  function groupList(index) {
    return groups.map(group => {
      const count = levels.slice(group.from, group.to).filter((_, offset) => isDone(group.from + offset)).length;
      const open = index >= group.from && index < group.to;
      return '<details class="level-group"' + (open ? " open" : "") + '><summary>' + group.title +
        '<span>' + count + '/' + (group.to - group.from) + '</span></summary><ol class="level-list" start="' +
        (group.from + 1) + '">' + levelLinks(index, group) + '</ol></details>';
    }).join("");
  }

  function summary(records) {
    return completedCount(records) + " de " + levels.length + " retos resueltos";
  }

  const skills = [
    ["Navegación y lectura de archivos", [1, 2]],
    ["Permisos y mínimo privilegio", [3, 9]],
    ["Análisis de registros", [4, 5, 10]],
    ["Integridad y recuperación", [6, 12]],
    ["SSH y validación de HTTPS", [7, 8, 11]],
    ["Diagnóstico y cierre de incidencias", [13, 19, 24, 27]],
    ["Operación de servicios", [14, 15, 16, 21, 22]],
    ["Filtrado y confianza de software", [17, 18, 25]],
    ["Cuentas y custodia", [20, 23, 26]]
  ];

  function skillProgress(records) {
    return '<section class="card resource-card"><h2>Habilidades practicadas</h2><ul>' + skills.map(([title, steps]) => {
      const done = steps.filter(step => records[step] === true).length;
      const advanced = steps.findLast(step => step > 8 && records[step] === true);
      const hasReview = advanced !== undefined;
      const hasWork = done > 0;
      const label = hasReview ? "Repasar con otros datos" : "Volver al reto";
      const route = hasReview ? advanced + "/repaso" : steps.find(step => records[step] === true);
      const link = hasWork ? '<a class="button secondary" href="#bandit/' + route + '" aria-label="' +
        label + ': ' + escapeHtml(title) + '">' + label + '</a>' : "";
      return '<li class="resource-row"><div class="resource-body"><h3>' + escapeHtml(title) + '</h3><p>' +
        done + " de " + steps.length + ' retos resueltos</p></div>' + link + '</li>';
    }).join("") + "</ul></section>";
  }

  function ticketKey(index, review) {
    return "ticket/" + (index + 1) + (review ? "/repaso" : "");
  }

  function solvedChallenge(level, count) {
    const title = state.review ? "Repaso completado" : count === levels.length ? "Itinerario completado" : "Reto resuelto";
    const next = state.index + 1 < levels.length
      ? '<a class="button primary" href="#bandit/' + (state.index + 2) + '">Siguiente reto</a>' : "";
    const repeat = state.review
      ? '<button class="button secondary" type="button" data-linux-reset>Repetir repaso</button>'
      : state.scenario ? '<a class="button secondary" href="#bandit/' + (state.index + 1) + '/repaso">Repasar con otros datos</a>' : "";
    return '<div class="linux-solved" id="linux-solved" tabindex="-1"><strong>' + title +
      '</strong><span class="xp-tag">' + (state.review ? reviewPoints : rewardFor(state.index)) + ' XP</span><p>' +
      escapeHtml(level.explanation) + '</p></div>' +
      guardiaLab.ticketView(completed[ticketKey(state.index, state.review)]) +
      '<div class="guard-actions">' + (state.review ? "" : next) + repeat + '</div>';
  }

  function view(requested, variant, records) {
    completed = records;
    const unlocked = nextIndex();
    const number = Number(requested);
    const requestedIndex = Number.isInteger(number) && number >= 1 && number <= levels.length ? number - 1 : null;
    const index = Math.min(requestedIndex ?? state?.index ?? unlocked, unlocked);
    const level = levels[index];
    const review = variant === "repaso" && requestedIndex === index && Boolean(level.build) && isDone(index);
    if ((requestedIndex !== null && requestedIndex > unlocked) || (variant === "repaso" && !review)) {
      history.replaceState(history.state, "", "#bandit/" + (index + 1));
    }
    if (state?.index !== index || state.review !== review) state = newState(index, review);
    const solved = review ? state.reviewFinished : isDone(index);
    const scenario = state.scenario;
    const hints = scenario?.hints ?? level.hints;
    const count = completedCount(records);
    const currentProgress = summary(records);
    const rewardLabel = review && reviewCredited(records, index + 1)
      ? "XP de repaso ya ganada"
      : "+" + (review ? reviewPoints : rewardFor(index)) + " XP al resolver";
    const answerView = solved ? solvedChallenge(level, count) : scenario ? guardiaLab.form(scenario) :
      '<form id="linux-answer"><label for="challenge-answer">' + escapeHtml(level.question) + '</label><div class="answer-entry">' +
      '<input id="challenge-answer" name="answer" maxlength="80" required autocomplete="off" autocapitalize="off" spellcheck="false"><button class="button primary" type="submit">Comprobar respuesta</button></div>' +
      '<p class="linux-answer-error" id="linux-answer-error" role="status"></p></form>';
    return '<header class="page-title linux-heading"><div><p class="eyebrow">Laboratorio · Linux y SSH</p><h1>Retos de Linux</h1>' +
      '<p>' + levels.length + ' retos de terminal, desde comandos básicos hasta operaciones de seguridad.</p></div>' +
      '<a class="button secondary" href="' + officialUrl + '" target="_blank" rel="noopener noreferrer">Bandit en OverTheWire</a></header>' +
      '<div class="linux-layout"><aside class="card level-panel"><h2>Itinerario de retos</h2><p class="level-progress">' + currentProgress + "</p>" +
      bar(count / levels.length * 100, currentProgress) + groupList(index) + '</aside>' +
      '<div class="linux-content"><section class="card challenge-brief"><p class="eyebrow">' +
      (review ? "Repaso · Otros datos" : "Reto " + (index + 1) + " de " + levels.length) +
      '</p><h2>' + escapeHtml(level.title) + '</h2><p>' + escapeHtml(level.task) + '</p>' +
      (!solved ? '<span class="xp-tag">' + rewardLabel + '</span>' : '') +
      (scenario && !solved ? '<div id="guard-checklist">' + guardiaLab.checklist(scenario) + '</div>' : "") + '</section>' +
      '<section class="terminal-panel" aria-labelledby="terminal-title"><header class="terminal-top"><h2 id="terminal-title">' +
      icon("terminal") + ' Terminal simulada</h2><button class="terminal-reset" type="button" data-linux-reset>Reiniciar terminal</button></header>' +
      '<div class="terminal-log" id="terminal-log" role="log" aria-label="Salida de la terminal" tabindex="0">' + transcript() +
      '</div><form id="linux-terminal" class="terminal-line"><label for="terminal-command" class="visually-hidden">Comando de terminal</label>' +
      '<span id="terminal-prompt" aria-hidden="true">' + escapeHtml(promptText()) + '</span><input id="terminal-command" name="command" maxlength="180" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<button class="terminal-run" type="submit">Ejecutar</button></form></section>' +
      '<details class="card linux-hints"><summary>Ver pistas</summary><p>' + escapeHtml(hints[0]) +
      '</p><details><summary>Ver pista concreta</summary><p>' + escapeHtml(hints[1]) + '</p></details></details>' +
      '<section class="card linux-answer" aria-label="Respuesta del reto">' + answerView + '</section></div></div>';
  }

  function submit(event, save, render) {
    const form = event.target;
    if (!["linux-terminal", "linux-answer"].includes(form.id)) return false;
    event.preventDefault();
    if (form.id === "linux-terminal") {
      const field = form.elements.command;
      const line = field.value.trim();
      if (!line) return true;
      state.history = [...state.history.slice(-39), line];
      state.historyCursor = state.history.length;
      runLine(line);
      field.value = "";
      updateTerminal();
      const feedback = state.scenario && document.querySelector("#linux-answer-error");
      if (feedback) feedback.textContent = "";
      field.focus();
      return true;
    }
    const scenario = state.scenario;
    const formData = new FormData(form);
    const error = scenario ? guardiaLab.validate(scenario, formData) :
      String(formData.get("answer") ?? "").trim().toLowerCase() !== levels[state.index].answer.toLowerCase() ?
        "Aún no coincide. Revisa la salida de la terminal o abre una pista." : "";
    if (error) {
      document.querySelector("#linux-answer-error").textContent = error;
      return true;
    }
    if (state.review) {
      state.reviewFinished = true;
      completed["repaso/" + (state.index + 1)] = true;
    } else completed[state.index + 1] = true;
    const ticket = scenario && guardiaLab.ticket(scenario, formData);
    if (ticket) completed[ticketKey(state.index, state.review)] = ticket;
    save();
    render("#linux-solved");
    document.querySelector("#linux-solved").scrollIntoView({ block: "nearest" });
    return true;
  }

  function reset(event, render) {
    if (!event.target.closest("[data-linux-reset]")) return false;
    state = newState(state.index, state.review);
    if (state.scenario) {
      render("#terminal-command");
      document.querySelector("#terminal-command").scrollIntoView({ block: "nearest" });
      return true;
    }
    updateTerminal();
    const input = document.querySelector("#terminal-command");
    input.value = "";
    input.focus();
    return true;
  }

  function historyKeys(event) {
    if (event.target.id !== "terminal-command" || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
    if (!state.history.length) return;
    event.preventDefault();
    const direction = event.key === "ArrowUp" ? -1 : 1;
    state.historyCursor = Math.max(0, Math.min(state.history.length, state.historyCursor + direction));
    event.target.value = state.history[state.historyCursor] ?? "";
  }

  function revealCurrentLevel() {
    const active = document.querySelector('.level-list a[aria-current="step"]');
    const list = active?.closest(".level-list");
    if (!active || list.scrollWidth <= list.clientWidth) return;
    const viewport = list.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.left < viewport.left || item.right > viewport.right) {
      list.scrollLeft += item.left - viewport.left;
    }
  }

  window.render_game_to_text = () => JSON.stringify(state && document.querySelector("#linux-terminal") ? {
    level: state.index + 1, title: levels[state.index].title, task: levels[state.index].task,
    resolved: state.review ? state.reviewFinished : isDone(state.index), review: state.review,
    progress: summary(completed), workingDirectory: state.cwd,
    terminal: state.remote ? "ssh-simulado" : "local", output: state.output.at(-1)?.result ?? state.message
  } : { mode: "fuera del laboratorio" });

  return { view, summary, stats, skillProgress, submit, reset, historyKeys, revealCurrentLevel };
})();
