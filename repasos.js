"use strict";

const miniGameAlternates = {
  impacto: {
    description: "Relaciona los nuevos incidentes con su efecto principal en el servicio o los datos.",
    cards: [
      ["Una tabla de inventario conserva el acceso, pero alguien altera el recuento de unidades.", 1, "Los datos dejan de representar el inventario real."],
      ["El servidor de turnos permanece caído durante el cambio de guardia.", 2, "El equipo pierde acceso oportuno a un servicio necesario."],
      ["Un buzón compartido permite a una cuenta externa leer informes internos.", 0, "El efecto directo es que información interna queda expuesta a otra cuenta."],
      ["Una copia de una orden conserva el formato, pero cambia su fecha de aprobación.", 1, "Cambiar la fecha compromete la exactitud del dato."]
    ]
  },
  "cambio-cortafuegos": {
    description: "Se va a limitar el panel de copias a un grupo de operaciones. Ordena un cambio con comprobaciones antes y después.",
    steps: [
      "Anotar qué grupos necesitan acceso y registrar la prueba inicial.",
      "Exportar las reglas actuales y acordar cuándo restaurarlas.",
      "Aplicar el filtro aprobado para el grupo de operaciones.",
      "Probar el acceso de operaciones y el bloqueo del resto."
    ]
  },
  "prueba-de-copia": {
    description: "Hay que recuperar un inventario en menos de treinta minutos y mantenerlo intacto. Elige dos evidencias que demuestran ese objetivo.",
    options: [
      ["El inventario fue restaurado y coincide con la huella de referencia.", true],
      ["Se incrementó la cuota del almacén de copias.", false],
      ["La prueba cronometrada terminó en dieciocho minutos.", true],
      ["El responsable dice que el sistema suele ser rápido.", false],
      ["El archivo tiene un nombre con fecha reciente.", false]
    ]
  },
  "mesa-auditoria": {
    description: "Clasifica las entradas del informe sobre cuentas de soporte y accesos de baja.",
    cards: [
      ["Una cuenta de baja figura activa en el listado obtenido hoy.", 1, "El listado es un resultado de revisión que se puede conservar como evidencia."],
      ["El procedimiento indica desactivar las cuentas al cerrar la baja.", 0, "Es el requisito que permite evaluar el resultado observado."],
      ["La solicitud probablemente no llegó a la cola de soporte.", 2, "Es una causa posible. El historial de la cola permitiría comprobarla."],
      ["El informe de la prueba muestra dos sesiones activas de esa cuenta.", 1, "La prueba aporta un resultado observado y documentado."]
    ]
  },
  "ciclo-auditoria": {
    description: "Ordena una revisión de bajas de usuarios, desde autorizar la muestra hasta cerrar el hallazgo.",
    steps: [
      "Acordar qué periodos y cuentas puede revisar la auditoría.",
      "Definir el criterio de baja y cómo se elegirá la muestra.",
      "Comparar la muestra con el directorio y comunicar las discrepancias verificadas.",
      "Volver a comprobar las cuentas tras su corrección y documentar el cierre."
    ]
  },
  "cierre-del-hallazgo": {
    description: "La copia restaurada debe estar disponible solo para el equipo de copias. Elige dos resultados directos para cerrar el hallazgo.",
    options: [
      ["Una cuenta de copias leyó correctamente el archivo restaurado.", true],
      ["El servidor se cambió de rack.", false],
      ["Una cuenta ajena al equipo no pudo leer ese mismo archivo.", true],
      ["La tarea tiene una fecha de ejecución prevista.", false],
      ["El informe se exportó a PDF.", false]
    ]
  },
  "triaje-de-alertas": {
    description: "Decide en qué estado está cada alerta del turno de tarde según la información que tienes.",
    cards: [
      ["Se observa actividad de una cuenta de servicio sin registro de cambio ni confirmación.", 1, "La actividad requiere contraste con las tareas autorizadas de esa cuenta."],
      ["El pico de red coincide con una transferencia aprobada y su huella coincide.", 0, "Las evidencias son coherentes con una operación prevista."],
      ["La persona responsable niega un acceso que el registro confirma y el equipo constata que no estaba autorizado.", 2, "Ya hay evidencia de un acceso no autorizado."],
      ["Un motor de detección alerta de un archivo y el análisis del archivo todavía está pendiente.", 1, "Se necesita revisar el archivo y su contexto antes de decidir."]
    ]
  },
  "incidente-en-curso": {
    description: "Una sesión no autorizada sigue abierta en un sistema de gestión. Organiza la actuación hasta comprobar que el servicio legítimo continúa.",
    steps: [
      "Relacionar la sesión activa con el activo y confirmar el alcance.",
      "Cerrar la sesión afectada según el procedimiento y avisar al equipo de respuesta.",
      "Preservar eventos de autenticación y documentar las medidas aplicadas.",
      "Confirmar que la sesión no reaparece y probar el acceso autorizado."
    ]
  },
  "entrega-de-incidente": {
    description: "Dejas una investigación de sesiones al equipo de noche. Marca los dos datos que sirven para seguirla.",
    options: [
      ["Sesión observada, hora UTC y registro que respalda el evento.", true],
      ["Nombre de una persona que alguien cree responsable.", false],
      ["Sesión cerrada, hora de cierre y análisis de otro activo aún pendiente.", true],
      ["Color del estado visual anterior a la investigación.", false],
      ["Una estimación sin fuente presentada como resultado.", false]
    ]
  },
  "piezas-cripto": {
    description: "Elige una protección para cada necesidad de un equipo que distribuye documentos y software.",
    cards: [
      ["Una imagen de respaldo debe ser legible solamente con la clave de recuperación.", 0, "El cifrado protege el contenido en reposo."],
      ["Antes de importar un archivo, se quiere comparar su huella con una referencia fiable.", 1, "La función hash permite detectar cambios respecto a la referencia."],
      ["El cliente debe verificar que la clave de publicación autorizó un paquete.", 2, "La firma digital permite verificar el vínculo con la clave de firma."],
      ["Los registros viajan por una red compartida y su contenido debe mantenerse confidencial.", 0, "El cifrado protege la confidencialidad durante el tránsito."]
    ]
  },
  "relevo-certificado": {
    description: "Vas a renovar el certificado de un portal de inventario. Ordena las acciones desde el inventario hasta la verificación externa.",
    steps: [
      "Confirmar el dominio público del servicio y la autoridad admitida.",
      "Preparar la renovación que cubre ese dominio y comprobar el plan de reversión.",
      "Instalar la renovación y su certificado intermedio en el servicio.",
      "Conectar desde el cliente previsto y comprobar identidad, fechas y cadena."
    ]
  },
  "identidad-https": {
    description: "El cliente solicita inventario.sede.example. Marca las tres evidencias que respaldan que el certificado es apto.",
    options: [
      ["La respuesta HTTP incluye el título que esperaba la persona usuaria.", false],
      ["El nombre alternativo del certificado incluye inventario.sede.example.", true],
      ["La fecha actual cae entre el inicio y el final de vigencia.", true],
      ["El nombre del servidor aparece en el inventario interno.", false],
      ["Los certificados intermedios enlazan a una raíz de confianza del cliente.", true]
    ]
  },
  "mapa-red": {
    description: "Relaciona tres tareas de un cambio de sede con los servicios de red correspondientes.",
    cards: [
      ["Los clientes de una red nueva deben recibir automáticamente una puerta de enlace.", 1, "La puerta de enlace es uno de los parámetros que puede entregar DHCP."],
      ["Los eventos de autenticación de dos sedes necesitan marcas horarias comparables.", 2, "NTP permite sincronizar los relojes entre sistemas."],
      ["El dominio del servicio debe devolver la dirección del equipo inventariado.", 0, "La resolución nombre a dirección se realiza mediante DNS."],
      ["Una reserva debe entregar al mismo equipo la dirección prevista al conectarse.", 1, "Una reserva de DHCP determina qué dirección recibe el cliente indicado."]
    ]
  },
  "servicio-degradado": {
    description: "Los usuarios ven tiempos de espera al consultar el inventario. Ordena una intervención con una operación de referencia.",
    steps: [
      "Medir una consulta real desde un cliente representativo.",
      "Comparar los tiempos con los registros del servicio y los cambios del turno.",
      "Ejecutar el cambio acordado dentro del alcance y con reversión preparada.",
      "Medir la misma consulta de nuevo y documentar el resultado."
    ]
  },
  "disco-casi-lleno": {
    description: "El sistema de turnos avisa de fallos al crear ficheros. Elige dos señales que vinculan el problema con inodos agotados.",
    options: [
      ["La capacidad en bytes del volumen todavía tiene margen.", false],
      ["El volumen de trabajo marca 100 % de inodos usados.", true],
      ["El proceso aparece activo en el listado de servicios.", false],
      ["La operación de prueba falla al crear un archivo nuevo en ese volumen.", true],
      ["El certificado TLS tiene una renovación programada.", false]
    ]
  }
};
