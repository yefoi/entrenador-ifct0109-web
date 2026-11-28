"use strict";

const operationsLab = (() => {
  const { workspace, requireArgs } = guardiaLab;
  const home = "/home/alumno/";

  function timedEvents(review) {
    const trusted = review ? "reloj-sede" : "reloj-aula";
    const other = "reloj-visitas";
    let selected = other;
    let checked = false;
    const originalOffset = review ? 370 : 450;
    const space = workspace({
      "reloj.txt": "Fuente actual: " + other + "\nDesfase medido: " + originalOffset + " s\nObjetivo: desfase de hasta 2 s.",
      "fuentes.txt": trusted + "   aprobada para el equipo\n" + other + "   zona de invitados, fuera de la política"
    });
    return {
      ...space,
      hints: ["Lee reloj.txt y fuentes.txt. Un desfase altera la secuencia aparente de los eventos.", "Usa sincronizar FUENTE con la fuente aprobada. Después ejecuta comprobar tiempo."],
      help: ["sincronizar FUENTE   Selecciona una fuente de tiempo simulada", "comprobar tiempo     Mide el desfase con la referencia del escenario"],
      checks: [
        ["Consultar el desfase y las fuentes", () => space.read("reloj.txt", "fuentes.txt"), "Consulta los dos archivos antes de validar."],
        ["Sincronizar con una fuente aprobada", () => selected === trusted, "La fuente de invitados queda fuera de la política. Revisa fuentes.txt."],
        ["Medir el desfase tras la corrección", () => checked, "Ejecuta comprobar tiempo después de sincronizar."]
      ],
      commands: {
        sincronizar(args) {
          requireArgs(args.length === 1 && [trusted, other].includes(args[0]), "sincronizar FUENTE (consulta fuentes.txt)");
          selected = args[0];
          checked = false;
          return "Fuente de tiempo configurada: " + selected + ".";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "tiempo", "comprobar tiempo");
          checked = selected === trusted;
          return checked ? "Desfase medido: 1 s. La marca horaria cumple el objetivo." :
            "Desfase medido: " + originalOffset + " s. Revisa la fuente configurada.";
        }
      }
    };
  }

  function nameService(review) {
    const host = review ? "turnos.intra.example" : "reportes.intra.example";
    const correct = review ? "192.0.2.72" : "192.0.2.23";
    const stale = review ? "192.0.2.19" : "192.0.2.81";
    let address = stale;
    let resolved = false;
    let checked = false;
    const space = workspace({
      "ticket.txt": "El navegador muestra un error al abrir " + host + ". La prueba directa al servidor de inventario funciona.",
      "inventario.txt": host + " debe resolver a " + correct + ". La dirección anterior era " + stale + "."
    });
    return {
      ...space,
      hints: ["Consulta inventario.txt y compara lo que devuelve resolver NOMBRE con la dirección esperada.", "Usa ajustar-dns NOMBRE DIRECCION. Luego repite resolver NOMBRE y probar-web NOMBRE."],
      help: ["resolver NOMBRE              Revisa la respuesta DNS del cliente simulado", "ajustar-dns NOMBRE DIRECCION  Actualiza el registro del escenario", "probar-web NOMBRE             Verifica la operación web desde el cliente"],
      checks: [
        ["Revisar el inventario y consultar la resolución", () => space.read("inventario.txt") && resolved,
          "Lee el inventario y ejecuta resolver para comprobar el nombre."],
        ["Corregir el registro DNS", () => address === correct, "La dirección configurada debe coincidir con el inventario."],
        ["Probar el servicio desde el cliente", () => checked, "Verifica el portal por nombre con probar-web después del cambio."]
      ],
      commands: {
        resolver(args) {
          requireArgs(args.length === 1 && args[0] === host, "resolver " + host);
          resolved = true;
          return host + " → " + address;
        },
        "ajustar-dns"(args) {
          requireArgs(args.length === 2 && args[0] === host && [correct, stale].includes(args[1]), "ajustar-dns " + host + " DIRECCION_DEL_INVENTARIO");
          address = args[1];
          checked = false;
          return "Registro actualizado. Vuelve a comprobar " + host + ".";
        },
        "probar-web"(args) {
          requireArgs(args.length === 1 && args[0] === host, "probar-web " + host);
          checked = address === correct;
          return checked ? "Cliente: HTTP 200 y página de inicio disponible." : "Cliente: el nombre resuelve a la dirección anterior. La operación web falla.";
        }
      }
    };
  }

  function patchPlan(review) {
    const current = review ? "4.1.0" : "2.3.1";
    const stable = review ? "4.1.2" : "2.3.4";
    const preview = review ? "4.2.0-beta" : "2.4.0-beta";
    let installed = current;
    let rehearsed = "";
    let verified = false;
    const space = workspace({
      "inventario.txt": "Servicio: visor-registros\nVersión en uso: " + current + "\nVentana de mantenimiento aprobada.",
      "boletin.txt": stable + "   estable, compatible con el archivo de registros\n" + preview + "   preliminar, requiere migrar el formato"
    });
    return {
      ...space,
      hints: ["Revisa el inventario y el boletín. Elige la versión que mantiene la compatibilidad.", "Ejecuta ensayar-parche VERSION, aplica la versión probada y usa comprobar visor."],
      help: ["ensayar-parche VERSION   Prueba el candidato en un entorno separado", "aplicar-parche VERSION   Instala el candidato estable tras el ensayo", "comprobar visor          Verifica la versión y la lectura de registros"],
      checks: [
        ["Consultar la versión y el boletín", () => space.read("inventario.txt", "boletin.txt"), "Lee inventario.txt y boletin.txt para justificar la versión."],
        ["Ensayar y aplicar el parche estable", () => installed === stable, "El parche debe superar el ensayo antes de aplicarse."],
        ["Verificar la función del visor", () => verified, "Ejecuta comprobar visor después del cambio."]
      ],
      commands: {
        "ensayar-parche"(args) {
          requireArgs(args.length === 1 && [stable, preview].includes(args[0]), "ensayar-parche VERSION_DEL_BOLETIN");
          rehearsed = args[0];
          return rehearsed === stable ? "Ensayo correcto. El visor lee el archivo existente y conserva su formato." :
            "Ensayo fallido. La versión preliminar requiere migrar el formato de registros.";
        },
        "aplicar-parche"(args) {
          requireArgs(args.length === 1, "aplicar-parche VERSION");
          if (args[0] !== stable || rehearsed !== stable) throw new Error("La versión indicada debe ser estable y haber superado su ensayo.");
          installed = stable;
          verified = false;
          return "Versión " + installed + " instalada en el visor simulado.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "visor", "comprobar visor");
          verified = installed === stable;
          return "Visor " + installed + ". Lectura del registro de prueba correcta.";
        }
      }
    };
  }

  function filterPolicy(review) {
    const profile = review ? "solo-operaciones" : "solo-gestion";
    const allowed = review ? "operador" : "administrador";
    const denied = review ? "proveedor" : "invitado";
    const validTests = new Map();
    let active = "general";
    const space = workspace({
      "politica-red.txt": allowed + " necesita acceder al panel.\n" + denied + " tiene conectividad de red, pero debe quedar fuera del panel.",
      "perfiles.txt": "general   ambos grupos pueden entrar\n" + profile + "   acceso solo para " + allowed + "\ncerrado   ambos grupos quedan fuera"
    });
    return {
      ...space,
      hints: ["Lee politica-red.txt y perfiles.txt. La política conserva el acceso de administración.", "Usa regla activar PERFIL y verifica tanto a " + allowed + " como a " + denied + " con probar-regla GRUPO."],
      help: ["regla activar PERFIL  Activa un perfil de filtrado del escenario", "probar-regla GRUPO    Prueba el acceso simulado al panel"],
      checks: [
        ["Leer la política y los perfiles", () => space.read("politica-red.txt", "perfiles.txt"), "Consulta los dos archivos para determinar qué origen necesita acceso."],
        ["Aplicar el perfil de menor alcance", () => active === profile, "Revisa los perfiles. El panel debe seguir disponible para el grupo autorizado."],
        ["Probar accesos permitido y denegado", () => validTests.get(allowed) === true && validTests.get(denied) === false,
          "Prueba ambos grupos con probar-regla después de activar el perfil."]
      ],
      commands: {
        regla(args) {
          requireArgs(args.length === 2 && args[0] === "activar" && ["general", profile, "cerrado"].includes(args[1]), "regla activar PERFIL");
          active = args[1];
          validTests.clear();
          return "Perfil activo: " + active + ".";
        },
        "probar-regla"(args) {
          requireArgs(args.length === 1 && [allowed, denied].includes(args[0]), "probar-regla " + allowed + " o " + denied);
          const access = active === "general" || (active === profile && args[0] === allowed);
          validTests.set(args[0], access);
          return args[0] + ": acceso " + (access ? "permitido" : "denegado") + ".";
        }
      }
    };
  }

  function signedPackage(review) {
    const key = review ? "KS-31" : "KR-21";
    const trusted = review ? "lector-delta" : "visor-estable";
    const unknown = review ? "lector-gamma" : "visor-comunidad";
    const altered = review ? "lector-alfa" : "visor-archivo";
    const checks = new Set();
    let selected = "";
    const space = workspace({
      "politica-firmas.txt": "Para este servicio se acepta una firma válida emitida con la clave de confianza " + key + ".",
      "paquetes.txt": [unknown, altered, trusted].join("\n")
    });
    return {
      ...space,
      hints: ["Consulta la clave de confianza y el inventario. La validez de una firma y la confianza en su emisor son comprobaciones distintas.", "Usa verificar-firma PAQUETE para cada candidato y seleccionar PAQUETE para registrar tu decisión."],
      help: ["verificar-firma PAQUETE  Consulta la firma del paquete simulado", "seleccionar PAQUETE      Registra qué paquete usarías"],
      checks: [
        ["Leer la política de firmas y el inventario", () => space.read("politica-firmas.txt", "paquetes.txt"), "Abre politica-firmas.txt y paquetes.txt."],
        ["Comparar las firmas de los tres candidatos", () => checks.size === 3, "Aún quedan candidatos por revisar con verificar-firma."],
        ["Elegir un paquete válido de un emisor de confianza", () => selected === trusted, "El candidato debe tener una firma válida y la clave indicada en la política."]
      ],
      commands: {
        "verificar-firma"(args) {
          requireArgs(args.length === 1 && [unknown, altered, trusted].includes(args[0]), "verificar-firma PAQUETE");
          checks.add(args[0]);
          if (args[0] === trusted) return "Firma válida. Emisor " + key + " de confianza.";
          if (args[0] === unknown) return "Firma válida. Emisor " + (review ? "KX-48" : "KX-64") + " fuera de la política.";
          return "Firma no válida. Los datos no coinciden con la firma.";
        },
        seleccionar(args) {
          requireArgs(args.length === 1 && [unknown, altered, trusted].includes(args[0]), "seleccionar PAQUETE");
          if (!checks.has(args[0])) throw new Error("Comprueba la firma del paquete antes de seleccionarlo.");
          selected = args[0];
          return "Paquete seleccionado para la revisión: " + selected + ".";
        }
      }
    };
  }

  function containSession(review) {
    const suspect = review ? "J92" : "M17";
    const approved = review ? "Q34" : "P04";
    const events = "10:08Z sesion=" + approved + " acceso previsto y confirmado\n10:14Z sesion=" + suspect + " acceso fuera de ventana, responsable confirma que no lo reconoce";
    const sessions = new Set([suspect, approved]);
    let preserved = false;
    let verified = false;
    const space = workspace({
      "sesiones.txt": suspect + "   sesión que requiere revisar\n" + approved + "   tarea confirmada",
      "registros.log": events
    });
    return {
      ...space,
      hints: ["Usa los identificadores de sesión para enlazar inventario y registros. Conserva los indicios antes de actuar.", "Ejecuta preservar registro, revoca solo la sesión no reconocida y usa comprobar sesiones."],
      help: ["preservar registro   Conserva una copia del registro simulado", "revocar SESION       Cierra una sesión del escenario", "comprobar sesiones   Confirma el estado de ambas sesiones"],
      checks: [
        ["Identificar ambas sesiones con evidencias", () => space.read("sesiones.txt", "registros.log"), "Consulta sesiones.txt y registros.log."],
        ["Conservar el registro original", () => preserved, "Ejecuta preservar registro antes de la contención."],
        ["Contener y verificar el acceso autorizado", () => verified, "La sesión no reconocida debe quedar revocada y la confirmada, activa. Ejecuta comprobar sesiones."]
      ],
      commands: {
        preservar(args) {
          requireArgs(args.length === 1 && args[0] === "registro", "preservar registro");
          space.files[home + "evidencia.log"] = { text: events + "\n", mode: "-rw-r-----" };
          preserved = true;
          return "Copia del registro preservada en evidencia.log.";
        },
        revocar(args) {
          requireArgs(args.length === 1 && [suspect, approved].includes(args[0]), "revocar SESION");
          if (!preserved) throw new Error("Conserva primero una copia de la evidencia.");
          if (args[0] === approved) throw new Error("La sesión está confirmada por el responsable. Revisa los eventos para delimitar la contención.");
          sessions.delete(args[0]);
          verified = false;
          return "Sesión " + args[0] + " revocada.";
        },
        comprobar(args) {
          requireArgs(args.length === 1 && args[0] === "sesiones", "comprobar sesiones");
          verified = preserved && !sessions.has(suspect) && sessions.has(approved);
          return [suspect, approved].map(id => id + ": " + (sessions.has(id) ? "activa" : "revocada")).join("\n");
        }
      }
    };
  }

  const levels = [
    {
      title: "El reloj se ha desfasado",
      task: "Las marcas horarias del equipo ya no coinciden con las del registro central. Revisa la fuente de tiempo, corrige el desfase y verifica el resultado.",
      explanation: "Una fuente aprobada y un desfase medido facilitan comparar los eventos de varios equipos.",
      build: timedEvents
    },
    {
      title: "¿Es DNS o el servicio?",
      task: "Un portal funciona por dirección, pero falla por nombre. Localiza el problema y prueba el resultado desde el cliente.",
      explanation: "La consulta DNS y la prueba funcional confirmaron que la corrección recuperó el acceso por nombre.",
      build: nameService
    },
    {
      title: "Pon a prueba un parche",
      task: "Hay una actualización pendiente del visor de registros. Usa el boletín para elegir un candidato, ensáyalo y confirma que el visor sigue funcionando.",
      explanation: "El ensayo redujo el riesgo del cambio y la prueba posterior confirmó la versión y la lectura de registros.",
      build: patchPlan
    },
    {
      title: "Acota el acceso de red",
      task: "El panel de administración admite un grupo de más. Ajusta el perfil de filtrado y prueba los dos accesos.",
      explanation: "La prueba positiva y la negativa muestran que la política bloquea el origen incorrecto y conserva el acceso necesario.",
      build: filterPolicy
    },
    {
      title: "Verifica un paquete firmado",
      task: "Hay tres paquetes candidatos en el inventario. Comprueba sus firmas y elige cuál cumple la política de confianza.",
      explanation: "El paquete elegido combina integridad comprobada y una firma de un emisor autorizado.",
      build: signedPackage
    },
    {
      title: "Contén una sesión sospechosa",
      task: "Una sesión sigue activa fuera de la ventana prevista. Correlaciona los eventos, conserva la evidencia y limita la contención a la sesión afectada.",
      explanation: "La evidencia quedó preservada, la sesión sospechosa quedó revocada y la tarea confirmada puede continuar.",
      build: containSession
    }
  ];
  return { levels };
})();
