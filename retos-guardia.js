"use strict";

const guardiaLab = (() => {
  const home = "/home/alumno/";
  const helpNote = "Los comandos de simulación cambian únicamente los datos del reto.";
  const trafficOptions = [
    ["evidencia", "La sesión autenticada intentó el cambio y el sistema lo denegó."],
    ["persona", "Los registros identifican con certeza a la persona que usó la cuenta."],
    ["privilegios", "El cambio de privilegios se aplicó correctamente."]
  ];

  function workspace(entries) {
    const files = Object.fromEntries(Object.entries(entries).map(([name, source]) =>
      [home + name, typeof source === "string" ? { text: source + "\n", mode: "-rw-r--r--" } : { ...source }]
    ));
    const inspected = new Set();
    return {
      files,
      observe: path => inspected.add(path),
      read: (...names) => names.every(name => inspected.has(home + name))
    };
  }

  function requireArgs(valid, usage) {
    if (!valid) throw new Error("Uso: " + usage);
  }

  function permissionMode(octal) {
    return "-" + [...octal].map(digit =>
      [4, 2, 1].map((bit, index) => Number(digit) & bit ? "rwx"[index] : "-").join("")
    ).join("");
  }

  function profileLine(certificate) {
    return certificate.id + "\n  Nombre: " + certificate.host + "\n  Vigencia: " +
      (certificate.valid ? "vigente" : "vencida") + "\n  Cadena: " + (certificate.trusted ? "de confianza" : "sin confianza");
  }

  function norm(text) {
    return String(text ?? "").trim().toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "");
  }

  function permissions(review) {
    const filename = review ? "procedimiento.txt" : "politica.txt";
    const groupUser = review ? "noa" : "analista";
    const otherUser = review ? "hugo" : "visitante";
    const space = workspace({
      [filename]: { text: "Documento interno sobre la revisión del turno.\n", mode: "-rw-rw-r--" },
      "politica-acceso.txt": "Archivo: " + filename + "\nPropietaria: operadora\nGrupo: auditoria (" + groupUser + ")\nCuenta ajena al grupo: " +
        otherUser + "\nLa propietaria debe leer y escribir. El grupo solo debe leer. El resto no debe tener acceso."
    });
    let mode = "664";
    const verified = new Map();
    const file = space.files[home + filename];

    return {
      ...space,
      hints: [
        "Lee politica-acceso.txt y usa ls -l. Cada dígito octal describe al propietario, al grupo y al resto, en ese orden.",
        "Para obtener los dígitos suma 4 por lectura, 2 por escritura y 1 por ejecución. Usa chmod MODO " + filename +
          " y comprueba ambas cuentas con probar-acceso USUARIO " + filename + "."
      ],
      help: [
        "chmod MODO ARCHIVO             Cambia el modo octal del archivo del reto",
        "probar-acceso USUARIO ARCHIVO  Simula la lectura como uno de los usuarios del caso"
      ],
      checks: [
        ["Leer la política de acceso", () => space.read("politica-acceso.txt"), "Lee politica-acceso.txt para identificar los accesos autorizados."],
        ["Aplicar el modo solicitado", () => mode === "640", () => {
          if (!(Number(mode[1]) & 4)) return "Al grupo le falta el permiso de lectura. Revisa el segundo dígito.";
          if (mode[2] !== "0") return "La última cifra aún concede permisos al resto. Compárala con la política.";
          return "Revisa los permisos de escritura y ejecución. En el grupo solo se necesita lectura.";
        }],
        ["Verificar lectura autorizada y denegada", () => verified.get(groupUser) === true && verified.get(otherUser) === false,
          "Ejecuta probar-acceso para ambas cuentas después del último cambio de modo."]
      ],
      commands: {
        chmod(args, resolvePath) {
          requireArgs(args.length === 2 && /^[0-7]{3}$/.test(args[0]), "chmod MODO ARCHIVO (tres dígitos octales)");
          if (resolvePath(args[1]) !== home + filename) throw new Error("Comprueba la carpeta con pwd y localiza el archivo del reto con ls.");
          mode = args[0];
          file.mode = permissionMode(mode);
          verified.clear();
          return filename + " ahora tiene el modo " + file.mode + " (" + mode + ").";
        },
        "probar-acceso"(args, resolvePath) {
          requireArgs(args.length === 2 && [groupUser, otherUser].includes(args[0]), "probar-acceso " + groupUser + " o " + otherUser + " ARCHIVO");
          if (resolvePath(args[1]) !== home + filename) throw new Error("Indica el archivo del reto. Revisa su nombre con ls.");
          const user = args[0];
          const canRead = Boolean(Number(mode[user === groupUser ? 1 : 2]) & 4);
          verified.set(user, canRead);
          return user + ": lectura " + (canRead ? "permitida" : "denegada") + " en " + filename + ".";
        }
      }
    };
  }

  function accessAlert(review) {
    const trace = review ? "R82" : "G41";
    const user = review ? "operaciones" : "soporte";
    const space = workspace({
      "alerta.txt": "Alerta: intento de cambio de privilegios en la sesión " + trace + ". Los registros usan UTC.",
      "ssh.log": [
        "09:01:02Z usuario=guardia sesion=A12 resultado=ACEPTADO",
        "09:04:18Z usuario=" + user + " sesion=" + trace + " resultado=ACEPTADO",
        "09:06:36Z usuario=auditoria sesion=M59 resultado=DENEGADO"
      ].join("\n"),
      "permisos.log": [
        "09:05:01Z sesion=A12 evento=LECTURA resultado=PERMITIDO",
        "09:05:49Z sesion=" + trace + " evento=CAMBIO_DE_PRIVILEGIOS resultado=DENEGADO",
        "09:07:22Z sesion=M59 evento=FIN_DE_SESION resultado=REGISTRADO"
      ].join("\n")
    });
    return {
      ...space,
      hints: [
        "Usa el identificador de sesión de alerta.txt para enlazar el registro de autenticación con el de permisos.",
        "Filtra ambos archivos por sesion=" + trace + ". Lee por separado el resultado del acceso y el resultado del cambio."
      ],
      checks: [
        ["Revisar los dos registros", () => space.read("ssh.log", "permisos.log"), "Consulta ssh.log y permisos.log. La alerta por sí sola no confirma la secuencia."]
      ],
      fields: [
        { name: "cuenta", label: "¿Qué cuenta abrió la sesión indicada en la alerta?" },
        { name: "conclusion", label: "¿Qué conclusión sostienen los registros?", options: trafficOptions }
      ],
      validate(fields) {
        if (norm(fields.get("cuenta")) !== user) return "Relaciona los eventos por sesión. La cuenta aparece en ssh.log en la línea que coincide con la alerta.";
        if (fields.get("conclusion") !== "evidencia") return "Separa el resultado de la autenticación del resultado del cambio. Una cuenta no identifica por sí sola a una persona.";
        return "";
      }
    };
  }

  function certificate(review) {
    const host = review ? "turnos.sede.example" : "portal.sede.example";
    const activeId = review ? "marzo" : "activo";
    const goodId = review ? "abril" : "reserva";
    const badId = review ? "alternativo" : "externo";
    const certificates = [
      { id: activeId, host, valid: false, trusted: true },
      { id: badId, host: review ? host : "archivos.sede.example", valid: true, trusted: !review },
      { id: goodId, host, valid: true, trusted: true }
    ];
    let active = certificates[0];
    let verified = false;

    function currentCertificate() {
      return "Certificado en servicio:\n" + profileLine(active);
    }

    const space = workspace({
      "portal.txt": "Nombre HTTPS oficial: " + host + "\nEl navegador muestra un aviso de certificado.",
      "cert-activo.txt": currentCertificate(),
      "certificados.txt": certificates.map(profileLine).join("\n\n")
    });

    return {
      ...space,
      hints: [
        "Compara el nombre oficial de portal.txt con el nombre, la vigencia y la cadena de cada certificado.",
        "Examina cert-activo.txt y certificados.txt. Usa certificado activar ID para seleccionar un candidato y comprobar https para verificarlo desde el cliente simulado."
      ],
      help: [
        "certificado activar ID  Instala un certificado del inventario del reto",
        "comprobar https         Verifica nombre, vigencia y cadena desde el cliente simulado"
      ],
      checks: [
        ["Identificar el nombre esperado y consultar el inventario",
          () => space.read("portal.txt", "certificados.txt"), "Lee portal.txt y certificados.txt antes de cerrar el caso."],
        ["Activar un certificado válido para el portal", () => active.id === goodId,
          "Revisa el certificado activo. Debe cubrir el nombre oficial, estar vigente y encadenar a una autoridad de confianza."],
        ["Verificar HTTPS después del cambio", () => verified, "Ejecuta comprobar https después de activar el certificado."]
      ],
      commands: {
        certificado(args) {
          requireArgs(args.length === 2 && args[0] === "activar", "certificado activar ID");
          const selected = certificates.find(item => item.id === args[1]);
          if (!selected) throw new Error("ID desconocido. Consulta certificados.txt.");
          active = selected;
          verified = false;
          space.files[home + "cert-activo.txt"].text = currentCertificate() + "\n";
          return "Certificado " + active.id + " activado en el portal simulado.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "https", "comprobar https");
          const issues = [];
          if (active.host !== host) issues.push("El nombre del certificado no coincide con " + host + ".");
          if (!active.valid) issues.push("El certificado está vencido.");
          if (!active.trusted) issues.push("La cadena no es de confianza para el cliente.");
          verified = issues.length === 0;
          return verified ? "HTTPS correcto en " + host + ". Nombre, vigencia y cadena verificados." : issues.join("\n");
        }
      }
    };
  }

  function backups(review) {
    const goodId = review ? "copia-delta" : "copia-b";
    const outdatedId = review ? "copia-gamma" : "copia-c";
    const brokenId = review ? "copia-epsilon" : "copia-a";
    const dataTotal = review ? 185 : 240;
    const copies = [
      { id: brokenId, age: 2, ok: false },
      { id: goodId, age: review ? 6 : 8, ok: true },
      { id: outdatedId, age: 26, ok: true }
    ];
    let restored;
    let dataChecked = false;
    let serviceChecked = false;
    const space = workspace({
      "procedimiento.txt": "Objetivo de recuperación: copia de 12 h de antigüedad como máximo.\nRestaura en el entorno de prueba. Valida los datos y luego ejecuta una prueba funcional.",
      "inventario-copias.txt": copies.map(copy =>
        copy.id + " | antigüedad " + copy.age + " h | integridad " + (copy.ok ? "correcta" : "incorrecta")).join("\n")
    });
    return {
      ...space,
      hints: [
        "Una copia reciente puede estar dañada. Contrasta su integridad y antigüedad con procedimiento.txt.",
        "Usa restaurar ID. Luego comprueba los datos y finalmente el servicio con comprobar datos y comprobar servicio."
      ],
      help: [
        "restaurar ID        Restaura la copia en el entorno de prueba simulado",
        "comprobar datos     Verifica datos y antigüedad de la copia restaurada",
        "comprobar servicio  Prueba una operación desde un cliente simulado"
      ],
      checks: [
        ["Revisar el procedimiento y el inventario", () => space.read("procedimiento.txt", "inventario-copias.txt"),
          "Consulta procedimiento.txt e inventario-copias.txt antes de cerrar el reto."],
        ["Restaurar una copia íntegra dentro del objetivo", () => restored?.id === goodId,
          "Falta una copia válida de hasta 12 h de antigüedad. Compara ambos criterios en el inventario."],
        ["Comprobar datos y servicio tras restaurar", () => dataChecked && serviceChecked,
          () => dataChecked ? "Ejecuta comprobar servicio para validar una operación del usuario." : "Ejecuta comprobar datos antes de validar el servicio."]
      ],
      commands: {
        restaurar(args) {
          requireArgs(args.length === 1, "restaurar ID");
          const selected = copies.find(copy => copy.id === args[0]);
          if (!selected) throw new Error("Copia desconocida. Consulta inventario-copias.txt.");
          if (!selected.ok) throw new Error("La comprobación de integridad ha fallado. El entorno de prueba conserva su estado anterior.");
          restored = selected;
          dataChecked = false;
          serviceChecked = false;
          return selected.id + " restaurada en el entorno de prueba.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && ["datos", "servicio"].includes(args[0]), "comprobar datos | comprobar servicio");
          if (!restored) throw new Error("Primero restaura una copia en el entorno de prueba.");
          if (args[0] === "datos") {
            dataChecked = restored.age <= 12;
            return dataChecked ? dataTotal + " registros validados. Copia dentro del objetivo de 12 h." :
              "La copia contiene datos legibles, pero supera el objetivo de 12 h de antigüedad.";
          }
          if (!dataChecked) throw new Error("Comprueba primero que los datos restaurados cumplen el objetivo.");
          serviceChecked = true;
          return "Prueba funcional correcta. El cliente pudo consultar un registro restaurado.";
        }
      }
    };
  }

  function portalDown(review) {
    const oldDisk = review ? 96 : 98;
    const newDisk = review ? 54 : 47;
    const oldLatency = review ? 3460 : 2350;
    const newLatency = review ? 206 : 185;
    const webErrors = review ? 11 : 8;
    const originalLog = "09:08Z portal ok\n09:11Z respuesta lenta\n09:13Z error de escritura: volumen de registros sin espacio\n09:14Z operación del usuario interrumpida\n";
    const fields = [
      { name: "diagnostico", label: "Diagnóstico y evidencia", placeholder: "Incluye el dato inicial de uso de disco." },
      { name: "accion", label: "Acción aplicada", placeholder: "Indica qué hiciste con los registros." },
      { name: "resultado", label: "Resultado verificado", placeholder: "Incluye la latencia final en ms y los errores observados." }
    ];
    let rotated = false;
    let verified = false;
    const metric = (disk, latency, errors) =>
      "Proceso web: activo\nDisco de registros: " + disk + "%\nLatencia p95: " + latency + " ms\nErrores en la prueba: " + errors + "\n";
    const space = workspace({
      "ticket.txt": 'Ticket de soporte\n«La web va a ratos y algunas operaciones dan error».\nRevisa las métricas y los eventos. Conserva los registros y valida la operación del usuario antes de cerrar.',
      "metricas.txt": { text: metric(oldDisk, oldLatency, webErrors), mode: "-rw-r--r--" },
      "portal.log": { text: originalLog, mode: "-rw-r-----" }
    });
    return {
      ...space,
      fields,
      ticket: true,
      hints: [
        "El proceso figura activo. Compara la latencia y el uso de disco con el tipo de error que aparece en portal.log.",
        "Después de reunir la evidencia, ejecuta rotar registros para conservar el histórico. Usa comprobar portal para probar el resultado desde el cliente."
      ],
      help: [
        "rotar registros   Archiva los registros activos según el procedimiento simulado",
        "comprobar portal  Ejecuta una operación del usuario y devuelve sus métricas"
      ],
      checks: [
        ["Revisar métricas y registro del portal", () => space.read("metricas.txt", "portal.log"),
          "Consulta metricas.txt y portal.log para reunir la evidencia del problema."],
        ["Liberar espacio manteniendo el histórico", () => rotated, "Aplica la rotación aprobada con rotar registros."],
        ["Verificar una operación del usuario", () => verified, "Ejecuta comprobar portal después de intervenir." ]
      ],
      commands: {
        rotar(args) {
          requireArgs(args.length === 1 && args[0] === "registros", "rotar registros");
          if (!space.read("metricas.txt", "portal.log")) throw new Error("Consulta primero metricas.txt y portal.log para justificar el cambio.");
          if (rotated) return "Los registros de este turno ya están archivados.";
          space.files[home + "portal-archivado.log"] = { text: space.files[home + "portal.log"].text, mode: "-rw-r-----" };
          space.files[home + "portal.log"].text = "09:19Z registro activo tras la rotación autorizada\n";
          space.files[home + "metricas.txt"].text = metric(newDisk, newLatency, 0);
          rotated = true;
          return "Histórico conservado en portal-archivado.log. Disco de registros al " + newDisk + "%.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "portal", "comprobar portal");
          if (!rotated) return "La operación falla al escribir. La latencia p95 sigue en " + oldLatency + " ms.";
          verified = space.files[home + "portal-archivado.log"].text === originalLog;
          return "Operación del usuario correcta. Latencia p95: " + newLatency +
            " ms. Se observaron 0 errores. Histórico de registros íntegro.";
        }
      },
      validate(form) {
        const diagnosis = norm(form.get("diagnostico"));
        const action = norm(form.get("accion"));
        const result = norm(form.get("resultado"));
        if (!/(disco|volumen|almacenamiento|espacio)/.test(diagnosis) || !new RegExp("\\b" + oldDisk + "\\s*%").test(diagnosis)) {
          return "Relaciona el fallo con el volumen de registros e incluye su porcentaje de uso inicial.";
        }
        if (!/(rotac|rote|rotad|rotar|archiv)/.test(action) || !/(registros|log)/.test(action)) {
          return "Describe la rotación o el archivado de los registros que aplicaste.";
        }
        if (!new RegExp("\\b" + newLatency + "\\s*ms\\b").test(result) ||
            !/(\b0 (errores|fallos)|sin (errores|fallos)|(errores|fallos):?\s*0\b)/.test(result)) {
          return "Anota la latencia final en ms y los errores observados en comprobar portal.";
        }
        return "";
      }
    };
  }

  const levels = [
    {
      title: "Un archivo al que accede demasiada gente",
      task: "Ajusta el modo del documento interno según su política. Demuestra que el grupo autorizado puede leerlo y que una cuenta ajena queda fuera.",
      explanation: "El modo y las dos pruebas de acceso confirman que has reducido la exposición y conservado el acceso necesario.",
      build: permissions
    },
    {
      title: "Una alerta de acceso sospechoso",
      task: "Cruza el registro de autenticación con el de permisos. Reconstruye qué pasó en la sesión indicada por la alerta.",
      explanation: "El mismo identificador vincula el inicio de sesión con el intento de cambio denegado. Los registros respaldan esos hechos y dejan abierta la identidad de la persona.",
      build: accessAlert
    },
    {
      title: "Un portal con aviso de certificado",
      task: "Diagnostica el aviso HTTPS. Selecciona un certificado del inventario y comprueba el resultado desde el cliente simulado.",
      explanation: "La prueba del cliente confirma la identidad, la vigencia y la cadena de confianza tras el cambio.",
      build: certificate
    },
    {
      title: "Una copia de seguridad bajo prueba",
      task: "Selecciona una copia que cumpla el objetivo de recuperación, restáurala y verifica los datos y el servicio.",
      explanation: "Restaurar, comprobar los datos y probar una operación del usuario demuestra que la copia sirve para recuperar el servicio.",
      build: backups
    },
    {
      title: "El portal se ha caído",
      task: "Te llega un ticket de soporte por una web que funciona a ratos. Diagnostica la causa, conserva los registros, recupera el portal y cierra el ticket con tres evidencias.",
      explanation: "Relacionaste el consumo de disco con los errores, conservaste el histórico y confirmaste la recuperación desde el cliente.",
      build: portalDown
    }
  ];

  function checklist(scenario) {
    return '<ul class="guard-checks">' + scenario.checks.map(([label, done]) => {
      const checked = done();
      return '<li class="' + (checked ? "guard-check-done" : "") + '"><span class="guard-check-mark" aria-hidden="true">' +
        (checked ? "✓" : "○") + '</span><span><span class="visually-hidden">' + (checked ? "Completado. " : "Pendiente. ") +
        "</span>" + escapeHtml(label) + "</span></li>";
    }).join("") + "</ul>";
  }

  function form(scenario) {
    const fields = (scenario.fields ?? []).map(field => {
      const id = "guard-" + field.name;
      const name = escapeHtml(field.name);
      const label = '<label for="' + id + '">' + escapeHtml(field.label) + "</label>";
      const fieldHtml = field.options ?
        '<select id="' + id + '" name="' + name + '" required><option value="">Selecciona una conclusión</option>' +
        field.options.map(([key, text]) => '<option value="' + escapeHtml(key) + '">' + escapeHtml(text) + "</option>").join("") + "</select>" :
        scenario.ticket ?
          '<textarea id="' + id + '" name="' + name + '" maxlength="180" rows="2" required placeholder="' + escapeHtml(field.placeholder) + '"></textarea>' :
          '<input id="' + id + '" name="' + name + '" maxlength="80" required autocomplete="off" spellcheck="false">';
      return '<div class="guard-field">' + label + fieldHtml + "</div>";
    }).join("");
    return '<form id="linux-answer" class="guard-form"><h2>' + (scenario.ticket ? "Cierra el ticket" : "Valida el reto") + "</h2>" +
      fields + '<p class="linux-answer-error" id="linux-answer-error" role="status"></p>' +
      '<button class="button primary" type="submit">' + (scenario.ticket ? "Cerrar ticket" : "Validar reto") + "</button></form>";
  }

  function validate(scenario, formData) {
    const missing = scenario.checks.find(([, done]) => !done());
    if (missing) return typeof missing[2] === "function" ? missing[2]() : missing[2];
    return scenario.validate?.(formData) ?? "";
  }

  function ticket(scenario, formData) {
    return scenario.ticket ? scenario.fields.map(field => [field.label, String(formData.get(field.name) ?? "").trim()]) : undefined;
  }

  function ticketView(notes) {
    if (!Array.isArray(notes)) return "";
    return '<dl class="guard-ticket">' + notes.map(([label, value]) =>
      "<dt>" + escapeHtml(label) + "</dt><dd>" + escapeHtml(value) + "</dd>").join("") + "</dl>";
  }

  return { levels, helpNote, workspace, requireArgs, checklist, form, validate, ticket, ticketView };
})();
