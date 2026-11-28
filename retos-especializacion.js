"use strict";

const specialistLab = (() => {
  const { workspace, requireArgs } = guardiaLab;
  const home = "/home/alumno/";

  function offboarding(review) {
    const departing = review ? "lucia" : "iris";
    const retained = review ? "marco" : "leo";
    let reviewed = false;
    let inactive = false;
    let validated = false;
    const space = workspace({
      "baja.txt": "Baja autorizada de " + departing + ". Revoca el acceso y las sesiones abiertas. El servicio de guardia sigue a cargo de " + retained + ".",
      "cuentas.txt": departing + "  cuenta individual, 2 sesiones\n" + retained + "  cuenta individual, 1 sesión"
    });
    return {
      ...space,
      hints: ["Contrasta la petición de baja con el inventario antes de actuar.", "Usa verificar-cuenta USUARIO, retirar-acceso USUARIO y comprobar accesos."],
      help: ["verificar-cuenta USUARIO  Consulta el estado y las sesiones", "retirar-acceso USUARIO    Aplica una baja autorizada en el escenario", "comprobar accesos         Revisa ambas cuentas después del cambio"],
      checks: [
        ["Consultar la baja y verificar la cuenta", () => space.read("baja.txt", "cuentas.txt") && reviewed,
          "Lee baja.txt y cuentas.txt. Comprueba la identidad de la cuenta afectada."],
        ["Revocar acceso y sesiones", () => inactive, "Aplica la baja de la cuenta indicada en la solicitud."],
        ["Comprobar la baja y el acceso de guardia", () => validated, "Ejecuta comprobar accesos después de la baja."]
      ],
      commands: {
        "verificar-cuenta"(args) {
          requireArgs(args.length === 1 && [departing, retained].includes(args[0]), "verificar-cuenta USUARIO");
          if (args[0] === departing) reviewed = true;
          const active = args[0] === retained || !inactive;
          return args[0] + ": " + (active ? "activa, " + (args[0] === retained ? "1 sesión" : "2 sesiones") : "desactivada, 0 sesiones");
        },
        "retirar-acceso"(args) {
          requireArgs(args.length === 1, "retirar-acceso USUARIO");
          if (!reviewed || !space.read("baja.txt", "cuentas.txt")) throw new Error("Consulta la baja y verifica primero la cuenta afectada.");
          if (args[0] !== departing) throw new Error("La solicitud no autoriza retirar el acceso a esa cuenta.");
          inactive = true;
          validated = false;
          return departing + ": cuenta desactivada y sesiones revocadas.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "accesos", "comprobar accesos");
          validated = inactive;
          return departing + ": " + (inactive ? "desactivada, 0 sesiones" : "activa, 2 sesiones") + "\n" + retained + ": activa, guardia disponible";
        }
      }
    };
  }

  function inodes(review) {
    const candidate = review ? "cache" : "temporales";
    const used = review ? 51 : 42;
    const final = review ? 59 : 63;
    let diagnosed = false;
    let archived = false;
    let verified = false;
    const space = workspace({
      "aviso.txt": "El servicio no puede crear archivos nuevos. Se autoriza archivar " + candidate + " en el volumen de archivo.",
      "capacidad.txt": "Volumen de trabajo: " + used + " % de espacio ocupado. El informe muestra un número anormal de archivos pequeños."
    });
    return {
      ...space,
      hints: ["Un volumen puede agotar su capacidad de crear archivos aunque conserve espacio. Revisa ambos indicadores.", "Usa diagnosticar volumen, archivar el directorio autorizado y comprobar escrituras."],
      help: ["diagnosticar volumen    Consulta uso de espacio y de inodos", "archivar DIRECTORIO     Archiva el directorio autorizado", "comprobar escrituras    Prueba la creación de un archivo en el escenario"],
      checks: [
        ["Leer el aviso y comparar espacio e inodos", () => space.read("aviso.txt", "capacidad.txt") && diagnosed, "Lee aviso.txt y capacidad.txt. Ejecuta diagnosticar volumen."],
        ["Archivar el directorio autorizado", () => archived, "Archiva el directorio que autoriza el aviso para liberar inodos."],
        ["Verificar la creación de archivos", () => verified, "Ejecuta comprobar escrituras tras archivar."]
      ],
      commands: {
        diagnosticar(args) {
          requireArgs(args.length === 1 && args[0] === "volumen", "diagnosticar volumen");
          diagnosed = true;
          return "Espacio ocupado: " + used + " %. Inodos usados: " + (archived ? final : 100) + " %.";
        },
        archivar(args) {
          requireArgs(args.length === 1 && args[0] === candidate, "archivar " + candidate);
          if (!diagnosed) throw new Error("Diagnostica el volumen antes de intervenir.");
          archived = true;
          verified = false;
          return candidate + " archivado. Los inodos vuelven a tener margen.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "escrituras", "comprobar escrituras");
          verified = archived;
          return archived ? "Archivo de prueba creado correctamente." : "No queda margen para crear archivos nuevos.";
        }
      }
    };
  }

  function rollback(review) {
    const change = review ? "C29" : "C17";
    const unrelated = review ? "C28" : "C16";
    let rolledBack = false;
    let checked = false;
    const space = workspace({
      "cambios.txt": unrelated + "   actualización de documentación, completada a las 09:00\n" +
        change + "   configuración del servicio aplicada a las 09:12. Reversión aprobada con copia previa.",
      "servicio.log": "09:11Z operación del cliente correcta\n09:12Z nueva configuración " + change + "\n09:13Z operación del cliente falla al cargar la configuración"
    });
    return {
      ...space,
      hints: ["Relaciona la hora del primer error con el cambio que afecta al servicio.", "Usa revertir cambio ID para recuperar la copia aprobada y comprobar servicio para validar una operación."],
      help: ["revertir cambio ID  Restaura la configuración anterior del cambio", "comprobar servicio   Ejecuta una prueba funcional simulada"],
      checks: [
        ["Cruzar el historial con el registro", () => space.read("cambios.txt", "servicio.log"), "Lee cambios.txt y servicio.log para identificar el cambio previo al fallo."],
        ["Revertir el cambio asociado", () => rolledBack, "Selecciona el identificador de configuración con reversión aprobada."],
        ["Confirmar el acceso desde el cliente", () => checked, "Después de revertir, ejecuta comprobar servicio."]
      ],
      commands: {
        revertir(args) {
          requireArgs(args.length === 2 && args[0] === "cambio", "revertir cambio ID");
          if (args[1] !== change) throw new Error("Ese cambio no tiene una reversión autorizada para este servicio.");
          rolledBack = true;
          checked = false;
          return "Configuración anterior de " + change + " recuperada.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "servicio", "comprobar servicio");
          checked = rolledBack;
          return checked ? "Operación del cliente completada con la configuración recuperada." : "El servicio todavía falla al cargar la configuración.";
        }
      }
    };
  }

  function retention(review) {
    const eligible = review ? "L7" : "L4";
    const active = review ? "L5" : "L2";
    const hold = review ? "L6" : "L3";
    let archived = false;
    let checked = false;
    const space = workspace({
      "retencion.txt": "Se pueden archivar lotes con más de 30 días, siempre que no tengan una conservación especial. El histórico debe permanecer íntegro.",
      "lotes.txt": active + "  11 días, uso activo\n" + hold + "  44 días, conservación especial\n" + eligible + "  36 días, archivado autorizado"
    });
    return {
      ...space,
      hints: ["La antigüedad y las excepciones son dos condiciones distintas. Comprueba ambas.", "Ejecuta archivar lote ID y comprobar retencion. El contenido activo debe conservarse."],
      help: ["archivar lote ID       Mueve un lote elegible al histórico simulado", "comprobar retencion    Comprueba el archivo y la conservación de los otros lotes"],
      checks: [
        ["Consultar la política y el inventario", () => space.read("retencion.txt", "lotes.txt"), "Lee retencion.txt y lotes.txt."],
        ["Archivar solamente el lote elegible", () => archived, "Selecciona un lote antiguo con archivado autorizado."],
        ["Verificar el histórico y las excepciones", () => checked, "Ejecuta comprobar retencion después de archivar."]
      ],
      commands: {
        archivar(args) {
          requireArgs(args.length === 2 && args[0] === "lote", "archivar lote ID");
          if (args[1] !== eligible) throw new Error("El lote no cumple las condiciones de archivado. Revisa antigüedad y excepciones.");
          space.files[home + "archivo-" + eligible + ".txt"] = { text: "Lote " + eligible + ", histórico conservado.\n", mode: "-rw-r-----" };
          archived = true;
          checked = false;
          return eligible + " archivado con su referencia de histórico.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "retencion", "comprobar retencion");
          checked = archived;
          return checked ? eligible + ": histórico íntegro\n" + active + ": permanece activo\n" + hold + ": conservación especial intacta" : "No hay un lote archivado para comprobar.";
        }
      }
    };
  }

  function isolateEndpoint(review) {
    const endpoint = review ? "PC-12" : "PC-04";
    const billing = review ? "FAC-08" : "FAC-01";
    let isolated = false;
    let checked = false;
    const space = workspace({
      "alerta.txt": endpoint + " está escribiendo en un recurso compartido sin autorización. Contención aprobada para ese equipo.",
      "inventario.txt": endpoint + "  endpoint de oficina\n" + billing + "  servidor de facturación, conexión requerida para el turno"
    });
    return {
      ...space,
      hints: ["Localiza el activo de la alerta en el inventario. El alcance de la contención es un solo equipo.", "Usa aislar EQUIPO y comprobar red para confirmar el aislamiento y la continuidad de facturación."],
      help: ["aislar EQUIPO   Aísla el endpoint autorizado en la simulación", "comprobar red   Verifica el alcance de la contención"],
      checks: [
        ["Identificar el equipo y el servicio que debe seguir activo", () => space.read("alerta.txt", "inventario.txt"), "Lee la alerta y el inventario."],
        ["Aislar únicamente el equipo autorizado", () => isolated, "Limita el aislamiento al activo indicado por la alerta."],
        ["Verificar la contención y la continuidad", () => checked, "Ejecuta comprobar red después del aislamiento."]
      ],
      commands: {
        aislar(args) {
          requireArgs(args.length === 1, "aislar EQUIPO");
          if (args[0] !== endpoint) throw new Error("La contención aprobada no incluye ese equipo.");
          isolated = true;
          checked = false;
          return endpoint + " aislado en la red del escenario.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "red", "comprobar red");
          checked = isolated;
          return endpoint + ": " + (isolated ? "aislamiento comprobado" : "aún conectado") + "\n" + billing + ": facturación disponible";
        }
      }
    };
  }

  function compensate(review) {
    const appropriate = review ? "solo-operaciones" : "restringido";
    let active = "abierto";
    let checked = false;
    const space = workspace({
      "aviso.txt": "La actualización se realizará en la próxima ventana. Hasta entonces, permite el acceso administrativo solo al grupo autorizado.",
      "controles.txt": "abierto   acceso administrativo general\n" + appropriate +
        "   entrada limitada al grupo autorizado, servicio disponible\ncerrado   todos los accesos bloqueados"
    });
    return {
      ...space,
      hints: ["El control temporal debe reducir la exposición y dejar actuar al grupo que necesita el servicio.", "Usa control activar PERFIL y comprobar rutas para probar ambos accesos."],
      help: ["control activar PERFIL   Activa un control compensatorio del escenario", "comprobar rutas          Prueba acceso autorizado y acceso general"],
      checks: [
        ["Revisar el aviso y los controles disponibles", () => space.read("aviso.txt", "controles.txt"), "Lee aviso.txt y controles.txt."],
        ["Activar un control temporal apropiado", () => active === appropriate, "Escoge el perfil que mantiene el acceso del grupo autorizado."],
        ["Verificar los dos accesos", () => checked, "Ejecuta comprobar rutas tras activar el perfil."]
      ],
      commands: {
        control(args) {
          requireArgs(args.length === 2 && args[0] === "activar" && ["abierto", appropriate, "cerrado"].includes(args[1]), "control activar PERFIL");
          active = args[1];
          checked = false;
          return "Control temporal activo: " + active + ".";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "rutas", "comprobar rutas");
          checked = active === appropriate;
          return "Grupo autorizado: " + (active !== "cerrado" ? "permitido" : "denegado") +
            "\nAcceso general: " + (active === "abierto" ? "permitido" : "denegado");
        }
      }
    };
  }

  function evidenceTransfer(review) {
    const good = review ? "expediente-sur" : "expediente-b";
    const altered = review ? "expediente-norte" : "expediente-a";
    const compared = new Set();
    let registered = false;
    const space = workspace({
      "custodia.txt": "Para registrar una copia, debes verificar que su huella coincide con la referencia y que la entrega tiene origen y responsable.",
      "expedientes.txt": altered + "  copia recuperada fuera del proceso de custodia\n" + good + "  copia entregada con acta de custodia"
    });
    return {
      ...space,
      hints: ["El nombre del fichero no demuestra su integridad. Contrasta el resultado de ambas verificaciones.", "Ejecuta verificar EXPEDIENTE para cada copia. Luego registra la que cumple las condiciones."],
      help: ["verificar EXPEDIENTE  Comprueba el resultado de integridad y custodia", "registrar EXPEDIENTE   Anota la copia apta en el registro simulado"],
      checks: [
        ["Consultar el procedimiento y el inventario", () => space.read("custodia.txt", "expedientes.txt"), "Lee custodia.txt y expedientes.txt."],
        ["Verificar ambas copias", () => compared.size === 2, "Ejecuta verificar para los dos expedientes."],
        ["Registrar la copia apta", () => registered, "Registra el expediente cuya huella y custodia se han verificado."]
      ],
      commands: {
        verificar(args) {
          requireArgs(args.length === 1 && [good, altered].includes(args[0]), "verificar EXPEDIENTE");
          compared.add(args[0]);
          return args[0] === good ? "Huella coincidente. Origen y responsable registrados." : "Huella diferente y entrega sin custodia comprobada.";
        },
        registrar(args) {
          requireArgs(args.length === 1, "registrar EXPEDIENTE");
          if (!compared.has(args[0]) || args[0] !== good) throw new Error("La copia no reúne las condiciones de registro.");
          registered = true;
          return good + " incorporado al registro con su evidencia de entrega.";
        }
      }
    };
  }

  function shiftHandover(review) {
    const urgent = review ? "sesiones" : "accesos";
    const routine = review ? "inventario" : "portal";
    let priority = "";
    const managed = new Set();
    let verified = false;
    const space = workspace({
      "cola.txt": urgent + "  acceso no autorizado en curso, actuación aprobada\n" + routine + "  operación lenta, servicio disponible y alternativa confirmada",
      "politica.txt": "Atiende primero el riesgo activo. A continuación, comprueba la operación degradada. Para cerrar el turno hay que verificar ambos estados."
    });
    return {
      ...space,
      hints: ["Una incidencia activa de acceso tiene una urgencia distinta de una degradación con alternativa.", "Usa priorizar INCIDENCIA, gestionar INCIDENCIA en el orden acordado y comprobar turno al final."],
      help: ["priorizar INCIDENCIA   Registra qué caso va primero", "gestionar INCIDENCIA   Ejecuta la acción defensiva aprobada", "comprobar turno       Verifica los dos resultados antes de entregar"],
      checks: [
        ["Leer la cola y el criterio de prioridad", () => space.read("cola.txt", "politica.txt"), "Consulta cola.txt y politica.txt."],
        ["Gestionar el riesgo activo antes de la degradación", () => priority === urgent && managed.size === 2, "Prioriza la incidencia activa y gestiona las dos en el orden aprobado."],
        ["Comprobar el estado para entregar el turno", () => verified, "Ejecuta comprobar turno cuando hayas gestionado ambos casos."]
      ],
      commands: {
        priorizar(args) {
          requireArgs(args.length === 1 && [urgent, routine].includes(args[0]), "priorizar INCIDENCIA");
          if (managed.size) throw new Error("Ya hay actuaciones registradas. Reinicia la terminal para ensayar otra prioridad.");
          priority = args[0];
          return "Prioridad inicial registrada: " + priority + ".";
        },
        gestionar(args) {
          requireArgs(args.length === 1 && [urgent, routine].includes(args[0]), "gestionar INCIDENCIA");
          if (priority !== urgent || (!managed.has(urgent) && args[0] !== urgent)) {
            throw new Error("Atiende primero el acceso no autorizado en curso según la política.");
          }
          managed.add(args[0]);
          verified = false;
          return args[0] === urgent ? "Contención aprobada aplicada y evidencia conservada." : "Operación degradada revisada y nivel de servicio recuperado.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "turno", "comprobar turno");
          verified = managed.size === 2;
          return urgent + ": " + (managed.has(urgent) ? "contención verificada" : "pendiente") +
            "\n" + routine + ": " + (managed.has(routine) ? "prueba funcional correcta" : "pendiente");
        }
      }
    };
  }

  const levels = [
    {
      title: "Aplica una baja de acceso",
      task: "Confirma la cuenta de una baja autorizada, retira sus accesos y verifica que la guardia conserva su sesión.",
      explanation: "La verificación demuestra que la baja cerró los accesos de la cuenta indicada y mantuvo la continuidad de la guardia.",
      build: offboarding
    },
    {
      title: "Hay espacio y no se crean archivos",
      task: "Identifica qué recurso se agotó. Archiva el directorio autorizado y verifica que el servicio puede volver a escribir.",
      explanation: "El espacio y los inodos tienen límites independientes. La prueba de escritura confirma el efecto de la intervención.",
      build: inodes
    },
    {
      title: "Recupera un servicio tras un cambio",
      task: "Cruza la hora del fallo con el historial de cambios. Usa la reversión autorizada y comprueba el servicio desde el cliente.",
      explanation: "El historial apoya la elección de la reversión y una operación funcional confirma la recuperación.",
      build: rollback
    },
    {
      title: "Aplica la retención de registros",
      task: "Identifica el lote apto para el histórico y verifica que el lote en conservación especial sigue protegido.",
      explanation: "La antigüedad y las excepciones de conservación determinan qué datos pueden archivarse.",
      build: retention
    },
    {
      title: "Contén sin detener facturación",
      task: "Localiza el endpoint que sigue escribiendo sin autorización. Aíslalo y confirma que el servicio de facturación sigue disponible.",
      explanation: "Verificar el alcance de la contención protege al resto de la operación.",
      build: isolateEndpoint
    },
    {
      title: "Activa un control temporal",
      task: "La actualización tiene que esperar a la ventana de mantenimiento. Aplica el control que limita la exposición y conserva el acceso necesario.",
      explanation: "El control temporal reduce el alcance del acceso. Las dos pruebas verifican que mantiene el servicio requerido.",
      build: compensate
    },
    {
      title: "Verifica un expediente digital",
      task: "Compara dos copias de un expediente y registra la que cumple los requisitos de integridad y custodia.",
      explanation: "Una huella coincidente y una entrega trazable permiten registrar la copia con garantías.",
      build: evidenceTransfer
    },
    {
      title: "Entrega el turno con dos incidencias",
      task: "Hay dos incidencias abiertas. Justifica cuál atiendes primero, gestiona ambas y verifica sus resultados antes de entregar el turno.",
      explanation: "Priorizar el riesgo activo y verificar el estado final de ambos casos permite una entrega operativa clara.",
      build: shiftHandover
    }
  ];
  return { levels };
})();
