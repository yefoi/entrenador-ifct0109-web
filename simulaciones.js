"use strict";

const practiceSimulations = (() => {
  const permissions = ["Leer", "Modificar", "Administrar"];
  const sourceLabels = ["Informe", "Inventario", "Prueba de control"];
  const verdicts = [
    ["confirmado", "Confirmado"],
    ["falso", "Falso positivo"],
    ["pendiente", "Falta evidencia"]
  ];

  const ok = evidence => ({ complete: true, evidence });
  const fail = message => ({ bad: true, message });
  const hint = message => ({ message });

  function control(action, value, label, options = {}) {
    const { active, viewed, labelFor, primary } = options;
    return '<button class="button ' + (primary ? "primary" : "secondary") + (viewed ? " sim-viewed" : "") +
      '" type="button" data-game-action="sim" data-sim-action="' + action + '"' +
      (value === undefined ? "" : ' data-sim-value="' + escapeHtml(value) + '"') +
      (active === undefined ? "" : ' aria-pressed="' + active + '"') +
      (labelFor ? ' aria-label="' + escapeHtml(labelFor) + '"' : "") +
      '>' + escapeHtml(label) + '</button>';
  }

  function controls(markup) {
    return '<div class="sim-controls">' + markup + '</div>';
  }

  function caseBrief(title, text) {
    return '<div class="sim-brief"><h2>' + escapeHtml(title) + '</h2><p>' + escapeHtml(text) + '</p></div>';
  }

  function matrix(review) {
    const roles = review ? ["Administración", "Soporte", "Externo"] : ["Operaciones", "Auditoría", "Invitados"];
    const expected = review
      ? [[true, false, true], [true, true, false], [false, false, false]]
      : [[true, true, false], [true, false, false], [false, false, false]];
    const active = review
      ? [[true, true, true], [true, false, true], [true, false, false]]
      : [[true, true, true], [true, true, false], [true, false, false]];
    const policy = review
      ? "Administración necesita leer y administrar. Soporte necesita leer y modificar. La cuenta externa debe quedar fuera."
      : "Operaciones necesita leer y modificar. Auditoría solo debe leer. La cuenta de invitados debe quedar fuera.";
    let tested = [];

    return {
      body() {
        return caseBrief(review ? "Registro de mantenimiento" : "Carpeta de operaciones", policy) +
          '<table class="sim-matrix"><thead><tr><th scope="col">Rol</th>' +
          permissions.map(item => '<th scope="col">' + item + '</th>').join("") + '</tr></thead><tbody>' +
          active.map((row, role) => '<tr><th scope="row">' + roles[role] + '</th>' +
            row.map((flag, perm) => '<td>' + control("cell", role + ":" + perm, flag ? "Sí" : "No",
              { active: flag, labelFor: roles[role] + " · " + permissions[perm] }) + '</td>').join("") + '</tr>').join("") +
          '</tbody></table>' + (tested.length ? '<ul class="sim-results">' + tested.map(({ text, passed }) =>
            '<li class="' + (passed ? "success-text" : "review-text") + '">' + escapeHtml(text) + '</li>').join("") + '</ul>' : "") +
          controls(control("probe", undefined, "Probar accesos", { primary: true }));
      },
      act(action, value) {
        if (action === "cell") {
          const [role, perm] = value.split(":").map(Number);
          active[role][perm] = !active[role][perm];
          tested = [];
          return;
        }
        tested = roles.flatMap((role, row) => active[row].map((enabled, col) => ({
          text: role + " · " + permissions[col] + (enabled ? " permitido" : " bloqueado") +
            (enabled === expected[row][col] ? " según la política." : " fuera de la política."),
          passed: enabled === expected[row][col]
        })));
        const excessive = active.some((row, index) => row.some((flag, col) => flag && !expected[index][col]));
        if (excessive) return fail("Hay acceso no autorizado. Revisa los permisos que la política no concede.");
        if (tested.some(item => !item.passed)) return fail("Falta acceso necesario. Comprueba qué tareas necesita realizar cada rol.");
        return ok(tested.filter((_, index) => [1, 3, 6].includes(index)).map(item => item.text));
      },
      snapshot: () => ({ permisos: active, pruebas: tested })
    };
  }

  const findings = {
    initial: [
      ["Panel visible desde invitados", "El informe registra un acceso desde invitados.", "La política reserva el panel para la red de gestión.", "La conexión de prueba desde invitados se completó.", "confirmado"],
      ["Versión vulnerable según el escáner", "La versión detectada por el escáner parece antigua.", "El inventario registra el parche del proveedor incorporado a esa versión.", "La revisión autorizada verifica que el componente corregido está activo.", "falso"],
      ["Posible acceso a una copia", "El informe marca una conexión cerca de la hora de copia.", "La conexión coincide con un servidor de respaldo autorizado.", "Todavía falta el registro de autenticación del repositorio de copias.", "pendiente"]
    ],
    review: [
      ["Cambios fuera de ventana", "Una alerta agrupa tres modificaciones fuera de ventana.", "El inventario incluye un proceso nocturno con permiso para modificar.", "Falta el registro de ejecución del proceso para ese turno.", "pendiente"],
      ["Una baja conserva acceso", "El informe indica una cuenta de baja que todavía está activa.", "La solicitud de baja figura aprobada antes del turno.", "La comprobación interna confirma una sesión activa con esa cuenta.", "confirmado"],
      ["Servicio expuesto a otra red", "El resultado automático marca el puerto como accesible.", "La comprobación identifica otro activo en la dirección reutilizada.", "La prueba al servidor correcto confirma el bloqueo previsto.", "falso"]
    ]
  };

  function audit(review) {
    const cards = review ? findings.review : findings.initial;
    const selections = Array(cards.length).fill("");
    const opened = cards.map(() => new Set());
    const shown = Array(cards.length).fill(-1);
    return {
      body() {
        return caseBrief("Cruza las fuentes", "Consulta las tres fuentes de cada hallazgo. Decide qué está demostrado, qué se puede descartar y qué requiere más evidencia.") +
          '<div class="sim-findings">' + cards.map(([title, ...details], index) =>
            '<article class="sim-finding"><h3>' + escapeHtml(title) + '</h3>' +
            controls(sourceLabels.map((label, source) => control("inspect", index + ":" + source, label,
              { active: shown[index] === source, viewed: opened[index].has(source), labelFor: title + " · " + label })).join("")) +
            '<p class="sim-source">' + escapeHtml(shown[index] < 0 ? "Selecciona una fuente para verla." : details[shown[index]]) + '</p>' +
            controls(verdicts.map(([key, label]) => control("decide", index + ":" + key, label,
              { active: selections[index] === key, labelFor: title + " · " + label })).join("")) + '</article>').join("") +
          '</div>' + controls(control("close", undefined, "Cerrar revisión", { primary: true }));
      },
      act(action, value) {
        const [row, item] = value?.split(":") ?? [];
        if (action === "inspect") {
          shown[row] = Number(item);
          opened[row].add(Number(item));
        } else if (action === "decide") {
          selections[row] = item;
        } else {
          if (opened.some(links => links.size < sourceLabels.length)) return hint("Consulta las tres fuentes de cada hallazgo antes de cerrar.");
          if (selections.includes("")) return hint("Asigna una conclusión a cada hallazgo.");
          const wrong = cards.findIndex((card, index) => selections[index] !== card.at(-1));
          if (wrong >= 0) return fail("Revisa «" + cards[wrong][0] + "». Una duda sobre lo observado requiere evidencia adicional.");
          return ok(cards.map(([title], index) => title + " · " + verdicts.find(([key]) => key === selections[index])[1]));
        }
      },
      snapshot: () => ({ conclusiones: selections, fuentesConsultadas: opened.map(set => set.size) })
    };
  }

  function clock(minutes) {
    return String(Math.floor(minutes / 60)).padStart(2, "0") + ":" + String(minutes % 60).padStart(2, "0");
  }

  function timeline(review) {
    const session = review ? "R24" : "C31";
    const skew = review ? 2 : 4;
    const events = review ? [
      ["e1", "auth", 611, "J18", "Inicio de sesión autorizado"],
      ["e2", "auth", 612, session, "Inicio de sesión registrado"],
      ["e3", "red", 615, session, "Solicitud a un recurso restringido"],
      ["e4", "red", 616, "J18", "Consulta de un recurso permitido"],
      ["e5", "auth", 614, session, "Petición de autorización"],
      ["e6", "red", 618, session, "Acción bloqueada"]
    ] : [
      ["e1", "auth", 543, session, "Inicio de sesión registrado"],
      ["e2", "auth", 544, "G12", "Inicio de sesión autorizado"],
      ["e3", "red", 548, session, "Solicitud a un recurso restringido"],
      ["e4", "auth", 545, session, "Petición de autorización"],
      ["e5", "red", 549, "G12", "Consulta de un recurso permitido"],
      ["e6", "red", 550, session, "Acción bloqueada"]
    ];
    const selected = new Set();
    let offset = 0;
    let verdict = "";
    const adjustedTime = ([, source, time]) => source === "red" ? time + offset : time;
    const sorted = () => events.filter(event => selected.has(event[0])).sort((a, b) => adjustedTime(a) - adjustedTime(b));
    const tracked = [ ["confirmado", "La sesión inició y la acción quedó bloqueada."],
      ["persona", "Los registros identifican a la persona que usó la cuenta."],
      ["permitido", "La acción sobre el recurso restringido se completó."] ];

    return {
      body() {
        return caseBrief("Sesión " + session, "El reloj de Red está adelantado " + skew +
          " min respecto al de Autenticación. Selecciona los eventos de esta sesión y ajusta el desfase para ordenar el registro.") +
          '<div class="sim-event-grid">' + events.map(([id, source, time, key, summary]) =>
            control("event", id, clock(time) + " · " + (source === "red" ? "Red" : "Autenticación") + " · " + key + " · " + summary,
              { active: selected.has(id) })).join("") + '</div><h3>Ajuste de Red</h3>' +
          controls([-4, -2, 0, 2, 4].map(value => control("offset", String(value), (value > 0 ? "+" : "") + value + " min",
            { active: offset === value })).join("")) +
          '<div class="sim-timeline"><h3>Cronología ajustada</h3>' +
          (selected.size ? '<ol>' + sorted().map(event => '<li><time>' + clock(adjustedTime(event)) + '</time><span>' + escapeHtml(event[4]) + '</span></li>').join("") +
            '</ol>' : '<p class="muted">Selecciona los eventos que corresponden a la sesión.</p>') + '</div><h3>Conclusión</h3>' +
          controls(tracked.map(([id, label]) => control("verdict", id, label, { active: verdict === id })).join("")) +
          controls(control("check", undefined, "Validar cronología", { primary: true }));
      },
      act(action, value) {
        if (action === "event") {
          if (selected.has(value)) selected.delete(value);
          else selected.add(value);
        } else if (action === "offset") offset = Number(value);
        else if (action === "verdict") verdict = value;
        else {
          if (offset !== -skew) return fail("Revisa el desfase. Si Red va adelantado, hay que restar minutos a sus eventos.");
          if (events.some(([id, , , key]) => selected.has(id) !== (key === session))) {
            return fail("La selección aún incluye eventos de otra sesión o deja fuera un evento de " + session + ".");
          }
          if (!verdict) return hint("Selecciona una conclusión a partir de la cronología.");
          if (verdict !== "confirmado") return fail("Revisa el resultado registrado y separa la identidad de la cuenta de la persona que la usó.");
          return ok(sorted().map(event => clock(adjustedTime(event)) + " · " + event[4]));
        }
      },
      snapshot: () => ({ sesion: session, seleccion: [...selected], ajuste: offset, cronologia: sorted().map(event => clock(adjustedTime(event))) })
    };
  }

  function certificateChain(review) {
    const host = review ? "archivo.intra.example" : "portal.intra.example";
    const issuer = review ? "Intermedia Turno" : "Intermedia Operaciones";
    const trusted = review ? "Raíz Turno" : "Raíz Aula";
    const leaves = [
      { id: review ? "archivo" : "portal", label: host + " · vigente · emisor " + issuer, name: host, authority: issuer, valid: true },
      { id: "vencido", label: host + " · vencido · emisor " + issuer, name: host, authority: issuer, valid: false },
      { id: "alias", label: "otro.intra.example · vigente · emisor Intermedia Visitas", name: "otro.intra.example", authority: "Intermedia Visitas", valid: true }
    ];
    const intermediates = [
      { id: review ? "intermedia-turno" : "intermedia-ops", label: issuer + " · emisor " + trusted, name: issuer, authority: trusted },
      { id: "intermedia-visitas", label: "Intermedia Visitas · emisor Raíz Visitas", name: "Intermedia Visitas", authority: "Raíz Visitas" }
    ];
    const roots = [
      { id: review ? "raiz-turno" : "raiz-aula", label: trusted + " · de confianza", name: trusted, trusted: true },
      { id: "raiz-visitas", label: "Raíz Visitas · fuera del almacén de confianza", name: "Raíz Visitas", trusted: false }
    ];
    const columns = [["leaf", "Servidor", leaves], ["intermediate", "Intermedio", intermediates], ["root", "Raíz", roots]];
    const selected = {};
    return {
      body() {
        return caseBrief("Nombre solicitado", host + ". Construye la cadena desde el certificado que presenta el servidor hasta una raíz de confianza.") +
          '<div class="sim-chain">' + columns.map(([role, label, values]) => '<section><h3>' + label + '</h3>' +
            values.map(item => control(role, item.id, item.label, { active: selected[role] === item.id })).join("") + '</section>').join("") + '</div>' +
          controls(control("check", undefined, "Validar cadena", { primary: true }));
      },
      act(action, value) {
        if (action !== "check") {
          selected[action] = value;
          return;
        }
        if (columns.some(([field]) => !selected[field])) return hint("Selecciona el certificado del servidor, el intermedio y la raíz.");
        const leaf = leaves.find(item => item.id === selected.leaf);
        const inter = intermediates.find(item => item.id === selected.intermediate);
        const root = roots.find(item => item.id === selected.root);
        if (leaf.name !== host) return fail("El certificado del servidor pertenece a otro nombre.");
        if (!leaf.valid) return fail("El certificado del servidor está vencido.");
        if (leaf.authority !== inter.name) return fail("El intermedio elegido no coincide con el emisor del certificado de servidor.");
        if (inter.authority !== root.name || !root.trusted) return fail("Revisa la raíz. Debe ser el emisor del intermedio y figurar como de confianza.");
        return ok([host + " · nombre y vigencia comprobados", inter.name + " · emisor coincidente", root.name + " · raíz de confianza"]);
      },
      snapshot: () => ({ host, certificados: selected })
    };
  }

  function diagnosis(review) {
    const actionNeeded = review ? "corregir-dns" : "rotar";
    const evidence = review ? {
      ticket: "El portal de inventario falla al usar su nombre. La prueba directa al servidor actual funciona.",
      registro: "El nombre resuelve a 192.0.2.81. El inventario indica 192.0.2.23. El destino anterior devuelve HTTP 502."
    } : {
      ticket: "La web va a ratos. Enviar un formulario falla aunque el proceso del servidor figura activo.",
      registro: "El volumen de registros está al 98 %. Las escrituras del portal fallan con «sin espacio». El histórico se debe conservar."
    };
    const seen = new Set();
    let opened = "";
    let fixed = false;

    const metrics = () => fixed ? (review ? ["205 ms", "0 de 10", "HTTP 200"] : ["190 ms", "0 de 10", "47 %"])
      : (review ? ["2340 ms", "6 de 10", "HTTP 502"] : ["2350 ms", "8 de 10", "98 %"]);
    return {
      body() {
        return caseBrief(review ? "Portal de inventario" : "Portal de formularios", "Consulta el ticket y el registro, ejecuta una intervención y valida la operación desde el cliente.") +
          '<div class="sim-metrics' + (fixed ? "" : " sim-metrics-alert") + '">' +
          ["Latencia p95", "Operaciones con error", review ? "Respuesta por nombre" : "Disco de registros"]
            .map((label, index) => '<div><span>' + label + '</span><strong>' + metrics()[index] + '</strong></div>').join("") + '</div>' +
          controls(control("observe", "ticket", "Ver ticket", { active: opened === "ticket", viewed: seen.has("ticket") }) +
            control("observe", "registro", "Ver registro inicial", { active: opened === "registro", viewed: seen.has("registro") })) +
          '<p class="sim-source">' + escapeHtml(evidence[opened] ?? "Selecciona una fuente para ver el detalle.") + '</p>' +
          '<h3>Intervención</h3>' + controls(control("intervene", "reiniciar", "Reiniciar el proceso") +
            control("intervene", "rotar", "Rotar y archivar registros") + control("intervene", "corregir-dns", "Actualizar la entrada DNS")) +
          controls(control("probe", undefined, "Probar con cliente", { primary: true }));
      },
      act(action, value) {
        if (action === "observe") {
          opened = value;
          seen.add(value);
        } else if (action === "intervene") {
          if (seen.size !== 2) return hint("Consulta primero el ticket y el registro para justificar el cambio.");
          if (value !== actionNeeded) return fixed
            ? hint("La corrección ya está aplicada. Comprueba el resultado con el cliente.")
            : fail("La causa sigue presente. Relaciona el síntoma del ticket con la evidencia del registro.");
          fixed = true;
          return hint(review ? "La entrada DNS apunta al servidor del inventario. Comprueba el acceso desde el cliente." :
            "La rotación ha liberado espacio y conservado el histórico. Comprueba el formulario desde el cliente.");
        } else {
          if (!fixed) return fail("La operación del cliente sigue fallando. Consulta las evidencias y aplica una corrección.");
          return ok([review ? "El nombre resuelve al destino esperado y devuelve HTTP 200." : "El formulario se envía y el histórico sigue disponible.",
            "Latencia p95 " + metrics()[0], "Operaciones con error " + metrics()[1]]);
        }
      },
      snapshot: () => ({ fuentesConsultadas: [...seen], corregido: fixed, metricas: metrics() })
    };
  }

  const byModule = {
    MF0486_3: {
      id: "matriz-permisos", title: "Matriz de permisos",
      description: "Ajusta los accesos por rol y comprueba quién puede leer, modificar o administrar.",
      lesson: "Una buena política conserva el acceso necesario y bloquea las operaciones ajenas a cada rol.", build: matrix
    },
    MF0487_3: {
      id: "investigacion-auditoria", title: "Mesa de auditoría",
      description: "Cruza informes, inventario y pruebas para decidir qué hallazgos sostienen las evidencias.",
      lesson: "Cada conclusión depende de la evidencia recogida y de sus límites.", build: audit
    },
    MF0488_3: {
      id: "cronologia-incidente", title: "Cronología de un incidente",
      description: "Relaciona eventos de dos fuentes, ajusta sus relojes y reconstruye qué ocurrió en la sesión.",
      lesson: "Normalizar las horas y filtrar por identificador evita mezclar secuencias distintas.", build: timeline
    },
    MF0489_3: {
      id: "cadena-certificados", title: "Cadena de certificados",
      description: "Conecta los certificados y valida el nombre del servicio, la vigencia y la raíz de confianza.",
      lesson: "Una cadena válida enlaza emisores y certificados hasta una raíz que el cliente acepta.", build: certificateChain
    },
    MF0490_3: {
      id: "panel-diagnostico", title: "Panel de diagnóstico",
      description: "Consulta un ticket, intervén y comprueba en el panel si el usuario puede volver a trabajar.",
      lesson: "Una intervención se confirma al repetir la operación desde el cliente y observar sus métricas.", build: diagnosis
    }
  };

  return {
    game(code) {
      return { ...byModule[code], type: "simulacion" };
    }
  };
})();
