"use strict";

const arcadeGames = (() => {
  const directions = { arriba: [0, -1], derecha: [1, 0], abajo: [0, 1], izquierda: [-1, 0] };
  const note = message => ({ message });
  const fault = message => ({ bad: true, message });
  const win = (...evidence) => ({ complete: true, evidence });

  function button(action, value, label, options = {}) {
    const { classes = "", pressed, disabled = false, art = "", ariaLabel, draggable = false } = options;
    return '<button type="button" class="arcade-button ' + classes + '" data-game-action="arcade" data-arcade-action="' +
      action + '"' + (value === undefined ? "" : ' data-arcade-value="' + value + '"') +
      (ariaLabel ? ' aria-label="' + escapeHtml(ariaLabel) + '"' : "") +
      (draggable && !disabled ? ' draggable="true" data-arcade-drag="' + action + '"' : "") +
      (typeof pressed === "boolean" ? ' aria-pressed="' + pressed + '"' : "") + (disabled ? " disabled" : "") +
      ">" + art + '<span class="arcade-button-label">' + escapeHtml(label) + "</span></button>";
  }

  function status(text, state = "idle") {
    return '<span class="arcade-status is-' + state + '">' + escapeHtml(text) + "</span>";
  }

  function next(message, label, action, disabled = false) {
    return '<div class="arcade-console"><p>' + escapeHtml(message) + "</p>" + button(action, undefined, label, { classes: "is-primary", disabled }) + "</div>";
  }

  function firewall(review) {
    const routes = review ? [
      ["Administración", "Inventario", true], ["Aula", "Inventario", false],
      ["Aula", "Internet", true], ["Copias", "Archivo", true]
    ] : [
      ["Recepción", "Agenda", true], ["Invitados", "Agenda", false],
      ["Invitados", "Internet", true], ["Copias", "Almacén", true]
    ];
    const initial = review ? [false, true, true, false] : [true, true, false, false];
    let rules = [...initial];
    let readings = null;
    const tested = new Set();
    function body() {
      return '<div class="arcade-field arcade-switchboard"><p class="arcade-instruction">Mantén las conexiones de trabajo y la salida a Internet. Impide que la red de ' +
        escapeHtml(routes[1][0].toLowerCase()) + " llegue a " + escapeHtml(routes[1][1]) + ".</p>" +
        '<div class="arcade-routes">' + routes.map(([source, destination, shouldPass], index) => {
          const reading = readings?.[index];
          return '<div class="arcade-route"><span class="arcade-device">' + escapeHtml(source) + '</span><span class="arcade-wire" aria-hidden="true"></span>' +
            button("rule", index, rules[index] ? "Permitir" : "Bloquear", {
              pressed: rules[index], classes: "route-gate",
              ariaLabel: (rules[index] ? "Permitir" : "Bloquear") + " · " + source + " a " + destination
            }) +
            '<span class="arcade-wire" aria-hidden="true"></span><span class="arcade-device">' + escapeHtml(destination) + "</span>" +
            '<div class="arcade-route-result">' +
            (reading ? status(reading.allowed ? "Paquete entregado" : "Paquete bloqueado", reading.matches ? "good" : "bad") : status("Sin probar")) +
            (reading && !reading.matches ? '<small>Se esperaba ' + (shouldPass ? "permitir" : "bloquear") + "</small>" : "") + "</div></div>";
        }).join("") + "</div>" +
        next(readings ? readings.filter(item => item.matches).length + " de 4 rutas correctas" : "Envía cuatro paquetes de prueba después de ajustar las reglas.", "Simular tráfico", "probe") + "</div>";
    }

    function act(action, value) {
      if (action === "rule" && routes[value]) {
        rules[value] = !rules[value];
        readings = null;
      }
      if (action === "probe") {
        const key = rules.map(Number).join("");
        const repeated = tested.has(key);
        tested.add(key);
        readings = routes.map(([, , shouldPass], index) => ({ allowed: rules[index], matches: rules[index] === shouldPass }));
        const failures = readings.filter(item => !item.matches).length;
        if (failures) {
          const message = failures + " de 4 rutas incumplen el objetivo. Ajusta las compuertas y vuelve a enviar tráfico.";
          return repeated ? note(message) : fault(message);
        }
        return note("Los cuatro paquetes se comportaron como estaba previsto. Ya puedes aplicar las reglas.");
      }
      if (action === "confirm" && readings?.every(item => item.matches)) {
        return win(...routes.map(([source, destination], index) => source + " a " + destination + ": " + (readings[index].allowed ? "entregado" : "bloqueado")));
      }
    }

    return {
      act,
      body: () => body() + (readings?.every(item => item.matches) ? '<div class="arcade-finish">' + button("confirm", undefined, "Aplicar reglas", { classes: "is-primary" }) + "</div>" : ""),
      snapshot: () => ({ reglas: rules, tráfico: readings, rutas: routes.map(([from, to]) => [from, to]) })
    };
  }

  function audit(review) {
    const width = 8;
    const height = 5;
    const stations = [
      { id: "archive", at: [1, 1], name: "Archivo", glyph: "files" },
      { id: "console", at: [6, 1], name: "Consola", glyph: "computer" },
      { id: "bench", at: [6, 3], name: "Banco de pruebas", glyph: "radar" },
      { id: "desk", at: [1, 3], name: "Mesa de informes", glyph: "printer" }
    ];
    const walls = new Set(review ? ["3,1", "3,2", "3,3", "4,3"] : ["3,0", "3,1", "3,2", "4,2"]);
    const scope = review ? "Inventario: el personal puede acceder y el aula debe quedar fuera." : "Panel de gestión: solo el personal de administración debe poder entrar.";
    const profiles = review ? { staff: "Personal", guest: "Aula" } : { staff: "Administración", guest: "Invitados" };
    const measurements = { antes: {}, después: {} };
    let player = [0, 4];
    let stage = 0;
    const objective = ["Recoge el alcance en el Archivo.", "Comprueba los dos perfiles en el Banco de pruebas.", "Aplica la corrección aprobada en la Consola.", "Repite las dos pruebas en el Banco de pruebas.", "Entrega las evidencias en la Mesa de informes."];
    const reached = (a, b) => a[0] === b[0] && a[1] === b[1];
    const stationHere = () => stations.find(station => reached(station.at, player));
    const walkable = ([x, y]) => x >= 0 && x < width && y >= 0 && y < height && !walls.has(x + "," + y);

    function visit(id) {
      if (id === "archive" && stage === 0) {
        stage++;
        return note("Alcance guardado. " + scope);
      }
      if (id === "bench" && (stage === 1 || stage === 3)) {
        return { message: "Comprueba el acceso de cada perfil y guarda el resultado.", focus: '[data-arcade-action="measure"]:not(:disabled)' };
      }
      if (id === "console" && stage === 2) {
        stage++;
        return note("Corrección aplicada. La prueba posterior debe comprobar el acceso permitido y el denegado.");
      }
      if (id === "desk" && stage === 4) {
        return win(scope, profiles.guest + " tenía acceso en la prueba inicial.", "Después del cambio, " + profiles.staff +
          " conservó el acceso y " + profiles.guest + " quedó bloqueado.");
      }
      return note(objective[stage]);
    }

    function moveTo(goal) {
      const queue = [player];
      const seen = new Set([player.join(",")]);
      for (const cell of queue) {
        if (reached(cell, goal)) {
          player = cell;
          return true;
        }
        for (const [dx, dy] of Object.values(directions)) {
          const destination = [cell[0] + dx, cell[1] + dy];
          const key = destination.join(",");
          if (!seen.has(key) && walkable(destination)) {
            seen.add(key);
            queue.push(destination);
          }
        }
      }
      return false;
    }

    function act(action, value) {
      if (action === "measure" && stationHere()?.id === "bench" && (stage === 1 || stage === 3) && Object.hasOwn(profiles, value)) {
        const phase = stage === 1 ? "antes" : "después";
        const log = measurements[phase];
        if (Object.hasOwn(log, value)) return;
        log[value] = value === "staff" || stage === 1;
        if (Object.keys(log).length === 2) {
          stage++;
          return { message: "Las dos pruebas quedaron anotadas. " + objective[stage], focus: "[data-arcade-keyboard]" };
        }
        return { message: "Resultado guardado en el cuaderno.", focus: '[data-arcade-action="measure"]:not(:disabled)' };
      }
      if (action === "move" && Object.hasOwn(directions, value)) {
        const [dx, dy] = directions[value];
        const dest = [player[0] + dx, player[1] + dy];
        if (walkable(dest)) player = dest;
      }
      if (action === "interact") {
        const station = stationHere();
        return station ? visit(station.id) : note("Acércate a una estación para interactuar.");
      }
      if (action === "station") {
        const station = stations.find(item => item.id === value);
        if (station && moveTo(station.at)) return visit(station.id);
      }
    }

    function body() {
      const currentTests = stationHere()?.id === "bench" && (stage === 1 || stage === 3) ? measurements[stage === 1 ? "antes" : "después"] : null;
      const label = allowed => allowed === undefined ? "Pendiente" : allowed ? "Permitido" : "Bloqueado";
      return '<div class="arcade-field arcade-audit"><p class="arcade-instruction" aria-live="polite">' + escapeHtml(objective[stage]) + '</p>' +
        '<div class="arcade-workspace">' +
        '<div class="arcade-map" tabindex="0" data-arcade-keyboard aria-label="Sala de auditoría. Usa las flechas para moverte y E para interactuar." aria-describedby="arcade-map-help">' +
        '<canvas width="256" height="160" aria-hidden="true"></canvas>' + stations.map(station =>
          '<div class="arcade-map-pin" style="--column:' + station.at[0] + ";--row:" + station.at[1] + '">' +
          button("station", station.id, station.name, { classes: stationHere()?.id === station.id ? "is-current" : "" }) + "</div>"
        ).join("") + '</div><section class="arcade-journal"><h2>Cuaderno de evidencias</h2>' +
        '<table class="arcade-checks"><thead><tr><th scope="col">Perfil</th><th scope="col">Antes</th><th scope="col">Después</th></tr></thead><tbody>' +
        Object.entries(profiles).map(([id, name]) => '<tr><th scope="row">' + escapeHtml(name) + '</th><td>' +
          label(measurements.antes[id]) + '</td><td>' + label(measurements.después[id]) + '</td></tr>').join("") + '</tbody></table>' +
        (currentTests ? '<div class="arcade-buttons">' + Object.entries(profiles).map(([id, name]) =>
          button("measure", id, "Probar acceso de " + name, { disabled: Object.hasOwn(currentTests, id) })).join("") + "</div>" : "") +
        '</section></div><div class="arcade-console"><p id="arcade-map-help">Flechas o WASD para caminar. Pulsa E o toca una estación para usarla.</p>' +
        button("interact", undefined, "Interactuar", { classes: "is-primary", disabled: !stationHere() }) + "</div></div>";
    }

    function paint(canvas) {
      const ctx = canvas.getContext("2d");
      const box = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const l = x * 32;
          const t = y * 32;
          box((x + y) % 2 ? "#213848" : "#1d3143", l, t, 32, 32);
          box("#2a4554", l, t, 32, 1);
          box("#2a4554", l, t, 1, 32);
          box("#314e5b", l + 5, t + 5, 2, 2);
          if (walls.has(x + "," + y)) {
            box("#111925", l + 1, t + 1, 30, 30);
            box("#66808d", l + 2, t + 2, 28, 4);
            box("#405464", l + 2, t + 6, 28, 19);
            box("#29384a", l + 2, t + 25, 28, 5);
            box("#829aa3", l + 7, t + 12, 13, 2);
            box("#829aa3", l + 15, t + 20, 10, 2);
          }
        }
      }
      for (const { at: [x, y], glyph } of stations) {
        const l = x * 32;
        const t = y * 32;
        const accent = { files: "#edc16d", computer: "#a9f27b", radar: "#8ce1e8", printer: "#d8addf" }[glyph];
        box("#132635", l + 3, t + 3, 26, 24);
        box("#385769", l + 4, t + 3, 24, 2);
        box("#203d4e", l + 5, t + 19, 22, 7);
        box(accent, l + 8, t + 7, 16, 11);
        box("#102836", l + 10, t + 9, 12, 7);
        box(accent, l + 12, t + 11, 6, 2);
        box(accent, l + 17, t + 14, 4, 1);
        box(accent, l + 12, t + 21, 8, 2);
      }
      const [x, y] = player.map(coord => coord * 32);
      box("#101b25", x + 7, y + 23, 18, 5);
      box("#0e222c", x + 9, y + 7, 14, 19);
      box("#d5f78e", x + 10, y + 7, 12, 6);
      box("#7ecbd0", x + 11, y + 13, 10, 5);
      box("#b9f385", x + 10, y + 18, 12, 5);
      box("#f2f6d5", x + 11, y + 23, 4, 4);
      box("#f2f6d5", x + 17, y + 23, 4, 4);
    }

    return { body, act, paint, snapshot: () => ({ posición: player, paso: stage, objetivo: objective[stage], mediciones: measurements,
      obstáculos: [...walls], coordenadas: "origen arriba a la izquierda; x hacia la derecha e y hacia abajo" }) };
  }

  function incident(review) {
    const names = review ? ["Inventario", "Operaciones", "Archivo", "Administración"] : ["Agenda", "Recepción", "Archivos", "Consultas"];
    const links = [[0, 1], [1, 2], [0, 2], [2, 3]];
    const systems = names.map((name, id) => ({ name, isolated: false, infected: id === (review ? 2 : 1) }));
    let selected = review ? 2 : 1;
    let turns = 0;
    let recovered = 0;
    const journal = ["Turno 0 · Alerta en " + names[selected] + "."];
    function record(event) {
      journal.push("Turno " + turns + " · " + event);
      if (journal.length > 6) journal.shift();
    }

    function body() {
      const node = systems[selected];
      return '<div class="arcade-field"><p class="arcade-instruction">Aísla el origen para frenar la propagación. Restaura los equipos afectados y devuelve el servicio a toda la red.</p>' +
        '<div class="arcade-incident-board"><div class="arcade-node-grid">' + systems.map(({ name, isolated, infected }, index) => {
          const label = infected ? "Afectado" : "Limpio";
          return '<div class="arcade-node ' + (infected ? "is-infected" : "is-clean") + '">' +
            button("node", index, name, { pressed: selected === index, art: '<i class="pixel-token token-server" aria-hidden="true"></i>' }) +
            status(label, infected ? "bad" : "good") + status(isolated ? "Aislado" : "En red") + "</div>";
        }).join("") + '</div><div class="arcade-connections" aria-label="Enlaces de la red">' + links.map(([a, b]) =>
          status(names[a] + " · " + names[b], systems[a].isolated || systems[b].isolated ? "idle" : "good")).join("") +
        '</div></div><div class="arcade-console"><p><strong>' + escapeHtml(node.name) + "</strong> · Turno " + turns +
        '<br>Cada acción operativa consume un turno.</p><div class="arcade-buttons">' +
        button("isolate", undefined, node.isolated ? "Reconectar" : "Aislar", { classes: "is-primary" }) +
        button("restore", undefined, "Restaurar imagen limpia", { disabled: !node.isolated || !node.infected }) +
        button("wait", undefined, "Avanzar turno") + '</div></div><section class="arcade-journal"><h2>Bitácora del incidente</h2>' +
        '<ol class="arcade-events" aria-label="Últimos seis eventos">' + journal.map(entry => "<li>" + escapeHtml(entry) + "</li>").join("") +
        "</ol></section></div>";
    }

    function act(action, value) {
      if (action === "node" && systems[value]) {
        selected = Number(value);
        return;
      }
      if (!["isolate", "restore", "wait"].includes(action)) return;
      const node = systems[selected];
      if (action === "restore" && (!node.isolated || !node.infected)) return;
      turns++;
      if (action === "isolate") {
        node.isolated = !node.isolated;
        record((node.isolated ? "Aislamiento de " : "Reconexión de ") + node.name + ".");
      } else if (action === "restore") {
        node.infected = false;
        recovered++;
        record("Imagen limpia restaurada en " + node.name + ".");
      } else record("Se mantuvo la configuración de red.");
      const newHits = new Set();
      for (const [a, b] of links) {
        const first = systems[a];
        const second = systems[b];
        if (first.isolated || second.isolated || first.infected === second.infected) continue;
        newHits.add(first.infected ? b : a);
      }
      for (const index of newHits) systems[index].infected = true;
      if (systems.every(item => !item.infected && !item.isolated)) {
        return win(recovered + " equipos restaurados en " + turns + " turnos.", "Todos los equipos están limpios y conectados al cierre.");
      }
      if (newHits.size) {
        const event = "El incidente se propagó a " + [...newHits].map(index => names[index]).join(", ") + ".";
        record(event);
        return fault(event + " Aísla los nodos afectados.");
      }
    }
    return { body, act, snapshot: () => ({ turno: turns, seleccionado: selected, equipos: systems, bitácora: journal }) };
  }

  function integrity(review) {
    const materials = review ? [
      ["Inventario", "restauracion: 7 discos", "restauracion: 7 discos"],
      ["Registro de turno", "guardia: noche", "guardia: mañana"],
      ["Acta", "estado: firmada", "estado: firmada"],
      ["Recuento de material", null, "cajas: 9"]
    ] : [
      ["Parte de turno", "estado: completo", "estado: completo"],
      ["Copia de citas", "citas: 18", "citas: 81"],
      ["Inventario", "terminales: 6", "terminales: 6"],
      ["Listado de equipos", null, "equipos registrados: 12"]
    ];
    const packages = materials.map(([name, reference, received]) => ({ name, reference, received, location: "entry" }));
    let scan = null;
    let scanning = false;
    const current = () => packages.find(item => item.location === "reader");
    const digest = async text => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))]
      .map(byte => byte.toString(16).padStart(2, "0")).join("");
    const locationLabels = { accepted: "Verificado", held: "Cuarentena" };

    function body() {
      const loaded = current();
      return '<div class="arcade-field"><p class="arcade-instruction">Pulsa o arrastra un paquete al lector, mide su SHA-256 y llévalo a una bandeja.</p>' +
        '<p class="arcade-count">' + packages.filter(item => Object.hasOwn(locationLabels, item.location)).length + " de " +
        packages.length + " paquetes revisados</p>" +
        '<div class="arcade-parcels"><section><h2>Entrada</h2><div class="arcade-package-list">' +
        (packages.some(item => item.location === "entry") ? packages.map(({ name, location }, index) =>
          location === "entry" ? button("load", index, name, { disabled: Boolean(loaded), draggable: true, art: '<i class="pixel-token token-crate" aria-hidden="true"></i>' }) : ""
        ).join("") : '<p class="muted">Entrada vacía</p>') + '</div></section><section class="arcade-reader" data-arcade-drop="load"><h2>Lector SHA-256</h2>' +
        (loaded ? '<p class="arcade-reader-file"' + (scan ? ' draggable="true" data-arcade-drag="deliver"' : "") + '><strong>' +
          escapeHtml(loaded.name) + "</strong><code>" + escapeHtml(loaded.received) + "</code></p>" : '<p class="muted">Lector vacío</p>') +
        (scan ? '<dl class="arcade-digests" tabindex="-1"><dt>Referencia independiente</dt><dd>' +
          (scan.reference ? "<code>" + scan.reference + "</code>" : status("Sin referencia de confianza", "bad")) +
          '</dd><dt>Huella del archivo recibido</dt><dd><code>' + scan.actual + '</code></dd></dl>' : "") +
        '<div class="arcade-buttons">' + button("scan", undefined, "Medir huella", { classes: "is-primary", disabled: !loaded || Boolean(scan) || scanning }) +
        button("unload", undefined, "Volver a entrada", { disabled: !loaded || scanning }) + "</div></section>" +
        '<section><h2>Bandejas</h2><div class="arcade-package-list">' +
        Object.entries(locationLabels).map(([location, label]) => '<div class="arcade-destination" data-arcade-drop="deliver" data-arcade-value="' + location + '">' +
          button("deliver", location, location === "accepted" ? "Verificar" : "Poner en cuarentena", { disabled: !scan }) +
          '<ul aria-label="' + label + '">' + packages.filter(item => item.location === location)
            .map(item => "<li>" + escapeHtml(item.name) + "</li>").join("") + "</ul></div>").join("") +
        "</div></section></div></div>";
    }

    function act(action, value) {
      if (scanning) return;
      if (action === "load" && !current() && packages[value]?.location === "entry") packages[value].location = "reader";
      const loaded = current();
      if (!loaded) return;
      if (action === "unload") {
        loaded.location = "entry";
        scan = null;
      }
      if (action === "scan" && !scan) {
        scanning = true;
        const expected = loaded.reference === null ? null : digest(loaded.reference);
        return Promise.all([expected, digest(loaded.received)]).then(([reference, actual]) => {
          scan = { reference, actual };
          if (!reference) return note("Necesitas una referencia fiable para validar la integridad del archivo.");
          return note(reference === actual ? "Las dos huellas coinciden." : "Las dos huellas son distintas.");
        }).catch(() => note("No se pudo calcular SHA-256. Abre el juego desde el enlace seguro del entrenador."))
          .finally(() => { scanning = false; });
      }
      if (action === "deliver" && scan && Object.hasOwn(locationLabels, value)) {
        const expected = scan.reference === scan.actual ? "accepted" : "held";
        if (value !== expected) return fault(scan.reference ? "El paquete sigue en el lector. Compara la huella medida con la referencia." :
          "El paquete sigue en el lector. Ponlo en cuarentena hasta conseguir una referencia fiable.");
        loaded.location = value;
        scan = null;
        if (packages.every(item => Object.hasOwn(locationLabels, item.location))) {
          return win(...packages.map(item => item.name + ": " + locationLabels[item.location]));
        }
      }
    }
    return { body, act, snapshot: () => ({ paquetes: packages.map(({ name, location }) => ({ nombre: name, bandeja: location })), huellas: scan }) };
  }

  function repairs(review) {
    const size = 4;
    const source = 4;
    const cells = [
      null, { ports: [1, 2], rotate: true, name: "Curva de arriba" }, { ports: [1, 3], rotate: true, name: "Tramo recto" },
      { ports: [3], name: review ? "Inventario" : "Citas" },
      { ports: [1], name: "Central" }, { ports: [0, 2, 3], rotate: true, name: "Derivación" }, null, null,
      null, { ports: [0, 1], rotate: true, name: "Curva izquierda" }, { ports: [2, 3], rotate: true, name: "Curva derecha" }, null,
      null, null, { ports: [0, 1], rotate: true, name: "Curva final" }, { ports: [3], name: review ? "Telefonía" : "Archivos" }
    ];
    const rotations = review ? { 1: 2, 2: 3, 5: 2, 9: 3, 10: 3, 14: 1 } : { 1: 1, 2: 1, 5: 3, 9: 2, 10: 1, 14: 3 };
    const history = [];
    let moves = 0;
    const ports = index => cells[index]?.ports.map(port => (port + (rotations[index] ?? 0)) % 4) ?? [];
    const cardinal = ["norte", "este", "sur", "oeste"];
    const vectors = Object.values(directions);
    const terminals = [3, 15];
    function powered() {
      const live = new Set([source]);
      for (const index of live) {
        const x = index % size;
        const y = Math.floor(index / size);
        for (const side of ports(index)) {
          const [dx, dy] = vectors[side];
          if (x + dx < 0 || x + dx >= size || y + dy < 0 || y + dy >= size) continue;
          const other = index + dx + dy * size;
          if (ports(other).includes((side + 2) % 4)) live.add(other);
        }
      }
      return live;
    }

    function body() {
      const live = powered();
      const online = terminals.filter(index => live.has(index)).length;
      return '<div class="arcade-field arcade-repair"><p class="arcade-instruction">Gira las piezas de cable para unir la central con los dos servicios. Los tramos conectados se iluminan al momento.</p>' +
        '<div class="arcade-circuit" aria-label="Tablero de conexiones">' + cells.map((cell, index) => {
          if (!cell) return '<div class="arcade-tile is-empty" aria-hidden="true"></div>';
          const connections = ports(index);
          const art = '<span class="arcade-pipe" aria-hidden="true"><i></i>' + connections.map(side => '<b class="pipe-at-' + side + '"></b>').join("") + "</span>";
          const style = "arcade-tile" + (live.has(index) ? " is-live" : "");
          return cell.rotate ? button("rotate", index, cell.name, {
            classes: style, art, ariaLabel: cell.name + " · " + connections.map(side => cardinal[side]).join(", ")
          }) :
            '<div class="' + style + ' is-fixed">' + art + "<strong>" + escapeHtml(cell.name) + "</strong>" +
            status(live.has(index) ? "En línea" : "Sin señal", live.has(index) ? "good" : "bad") + "</div>";
        }).join("") + '</div><div class="arcade-console"><p>' + online + " de 2 servicios en línea · " + moves +
        (moves === 1 ? " giro" : " giros") + '</p><div class="arcade-buttons">' +
        button("undo", undefined, "Deshacer giro", { disabled: !history.length }) +
        button("confirm", undefined, "Verificar servicio", { classes: "is-primary", disabled: online !== terminals.length }) + "</div></div></div>";
    }

    function act(action, value) {
      if (action === "rotate" && cells[value]?.rotate) {
        history.push(value);
        if (history.length > 50) history.shift();
        rotations[value] = (rotations[value] + 1) % 4;
        moves++;
      }
      if (action === "undo" && history.length) {
        const last = history.pop();
        rotations[last] = (rotations[last] + 3) % 4;
        moves--;
      }
      if (action === "confirm" && terminals.every(index => powered().has(index))) {
        return win(...terminals.map(index => cells[index].name + " · Prueba de conexión correcta."), "Circuito resuelto en " + moves + " giros.");
      }
    }
    return { body, act, snapshot: () => {
      const live = powered();
      return { giros: rotations, movimientos: moves, conectados: [...live], enLínea: terminals.filter(index => live.has(index)).length,
        servicios: terminals.map(index => cells[index].name) };
    } };
  }

  const entries = {
    MF0486_3: { id: "cortafuegos-arcade", title: "Cortafuegos de guardia", theme: "network", mechanic: "Red y permisos", description: "Acciona las compuertas y envía tráfico de prueba por la red de una clínica.", build: firewall, lesson: "Comprueba los accesos que deben seguir operativos y los accesos que deben quedar bloqueados." },
    MF0487_3: { id: "auditoria-pixel", title: "Recoge el rastro", theme: "audit", mechanic: "Exploración", description: "Recorre la sala y compara el acceso de dos perfiles antes y después de corregir un fallo.", build: audit, lesson: "Una prueba comparable antes y después permite comprobar si la corrección funciona." },
    MF0488_3: { id: "contencion-arcade", title: "Corta la propagación", theme: "incident", mechanic: "Estrategia por turnos", description: "Aísla equipos afectados antes de que el problema se propague y recupera la red.", build: incident, lesson: "Aísla la actividad en curso antes de restaurar los equipos y reconectarlos." },
    MF0489_3: { id: "huellas-arcade", title: "Taller de huellas", theme: "integrity", mechanic: "Inspección de archivos", description: "Pasa paquetes por el lector SHA-256 y clasifícalos por lo que mida el equipo.", build: integrity, lesson: "Compara la huella del archivo recibido con una referencia obtenida por un canal de confianza." },
    MF0490_3: { id: "reconexion-arcade", title: "Reconecta el servicio", theme: "repair", mechanic: "Circuito de red", description: "Gira las piezas de cable hasta que la señal llegue a los dos servicios.", build: repairs, lesson: "Comprueba la conexión de cada servicio una vez restaurada la ruta." }
  };
  return { game: code => ({ ...entries[code], type: "arcade" }) };
})();
