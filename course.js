"use strict";

function lesson(title, description, sections, example) {
  return { title, description, sections, example };
}

function q(prompt, correct, explanation, ...options) {
  return { prompt, options, correct, explanation };
}

const modules = [
  {
    code: "MF0486_3", title: "Seguridad en equipos informáticos", short: "Seguridad en equipos",
    icon: "shield", color: "blue", center: 80, company: 27,
    summary: "Evalúa riesgos, protege los accesos y refuerza equipos y servidores.",
    lessons: [
      lesson("Impacto, riesgo y plan de seguridad", "Prioriza los controles según el impacto sobre el negocio.", [
        ["Activo, amenaza y vulnerabilidad", "Un activo tiene valor para la organización. Una amenaza puede dañarlo y una vulnerabilidad le deja expuesto. Registra el activo, el suceso posible y las consecuencias."],
        ["Confidencialidad, integridad y disponibilidad", "La confidencialidad limita quién puede leer los datos. La integridad protege su exactitud. La disponibilidad procura que el servicio sea accesible cuando se necesita."],
        ["Del riesgo a la acción", "Estima probabilidad e impacto con una escala común. Asigna responsable, tratamiento, fecha y criterio de verificación. Vuelve a valorar el riesgo residual tras el cambio."]
      ], "Si facturación tolera cuatro horas de caída, prueba una restauración y mide el tiempo hasta que el servicio se pueda usar."),
      lesson("Acceso físico, lógico y protección de datos", "Protege el equipo, la identidad y la información en capas.", [
        ["Protección física", "Controla el acceso a la sala de servidores y registra las visitas. Usa armarios cerrados y controles ambientales según el riesgo. Define quién puede retirar o destruir soportes."],
        ["Protección lógica", "Asigna cuentas individuales y permisos por función. Revisa privilegios, retira accesos obsoletos y aplica autenticación multifactor donde proceda."],
        ["Protección de la información", "Clasifica los datos por sensibilidad. Limita la recogida y el acceso, cifra los soportes que lo requieran y aplica la política de retención."]
      ], "El cifrado de disco protege un portátil apagado. El bloqueo de sesión y los permisos de aplicación aportan protección con el equipo encendido."),
      lesson("Robustecimiento y cortafuegos", "Reduce los servicios expuestos y verifica las reglas de red.", [
        ["Línea base", "Inventaría servicios, desactiva componentes innecesarios y prueba las actualizaciones antes de desplegarlas. Documenta el motivo y la caducidad de las excepciones."],
        ["Filtrado de red", "Define origen, destino, protocolo y servicio en cada permiso. Aplica denegación por defecto donde sea viable y comprueba el orden en que el producto evalúa las reglas."],
        ["Pruebas y reversión", "Guarda la configuración y prepara una ruta de administración alternativa. Después del cambio, prueba tanto el tráfico permitido como el denegado."]
      ], "Limita un panel de administración a la red de gestión. Comprueba que el panel funciona desde esa red y se bloquea desde las demás.")
    ],
    quiz: [
      q("¿Qué protege mejor los expedientes si se sustrae el disco?", 1, "Cifrar en reposo protege el soporte sustraído si la clave está protegida.", "Filtrar HTTP", "Cifrar el almacenamiento", "Aumentar la retención de DNS", "Cambiar el nombre del equipo"),
      q("¿Qué dato sale de un análisis de impacto?", 2, "El impacto permite fijar la interrupción máxima tolerable para la actividad.", "El modelo del cortafuegos", "La fecha de compra del equipo", "El tiempo máximo de interrupción tolerable", "El algoritmo de autenticación"),
      q("¿Qué evidencia valida mejor una regla de acceso restringido?", 0, "Probar acceso permitido y denegado comprueba disponibilidad y filtrado.", "Pruebas desde un origen autorizado y otro restringido", "Una captura del nombre de la regla", "Un ping desde gestión", "El número de reglas"),
      q("¿Qué medida aplica el mínimo privilegio?", 3, "Los permisos se ajustan a las tareas de cada rol.", "Rol administrador por defecto", "Cuenta compartida por turnos", "Conservar accesos antiguos", "Conceder solo los permisos de la función"),
      q("¿Qué es el riesgo residual?", 0, "Es el riesgo pendiente después del tratamiento. Puede aceptarse o requerir otros controles.", "El riesgo que permanece tras aplicar controles", "El coste del control", "La duración de la ventana de cambio", "La suma de los activos")
    ],
    lab: {
      title: "Protege un servidor de archivos", time: 8,
      intro: "Una oficina guarda documentación interna en un servidor. Reduce la exposición manteniendo su uso habitual.",
      evidence: ["Archivos   ·   acceso necesario desde la red interna", "Panel de gestión   ·   accesible desde cualquier origen", "Soporte   ·   cuenta compartida por tres personas", "Copias   ·   ninguna restauración documentada"],
      steps: [
        q("¿Cómo limitas el acceso al panel?", 0, "Limita el acceso a gestión y verifica también la denegación desde otros orígenes.", "Permitir desde gestión y verificar ambos resultados", "Permitir desde toda la red interna", "Cambiar solo el nombre del panel"),
        q("¿Cómo mejoras la trazabilidad del soporte?", 1, "Las identidades individuales atribuyen cambios y los permisos acotados reducen el impacto.", "Mantener una cuenta compartida y rotar la contraseña", "Asignar cuentas individuales y permisos por tarea", "Dar a cada operador privilegios completos"),
        q("¿Qué demuestra que la copia es recuperable?", 2, "Una restauración permite contrastar integridad y objetivos de recuperación.", "Confirmar que existe el archivo", "Contar cuántas copias hay", "Restaurar una muestra y comprobar integridad y tiempos")
      ]
    }
  },
  {
    code: "MF0487_3", title: "Auditoría de seguridad informática", short: "Auditoría de seguridad",
    icon: "search", color: "violet", center: 80, company: 27,
    summary: "Delimita una auditoría, valida hallazgos y redacta informes que faciliten la corrección.",
    lessons: [
      lesson("Alcance, criterios y evidencias", "Diseña una auditoría que pueda revisarse y repetirse.", [
        ["Autorización y alcance", "Acuerda activos, objetivo, ventana de trabajo, actividades permitidas y condiciones de parada. Documenta las exclusiones con el responsable."],
        ["Criterios y muestreo", "Vincula cada comprobación con un control o política. Explica cómo seleccionaste la muestra y registra las limitaciones de cobertura."],
        ["Protección de datos", "Restringe el acceso a los originales. Incluye en los informes solo los datos necesarios y prepara extractos minimizados cuando resulte adecuado."]
      ], "Si aparece un equipo fuera del alcance, regístralo y consulta al responsable antes de incluirlo en nuevas comprobaciones."),
      lesson("Interpretar inventarios y alertas", "Cruza los indicios de las herramientas con evidencia de configuración.", [
        ["Fuentes de información", "Un inventario de Nmap ayuda a comparar servicios observados y autorizados. Greenbone/OpenVAS aporta hallazgos para revisar. Wireshark permite analizar capturas previamente autorizadas."],
        ["Confirmación defensiva", "Contrasta cada aviso con inventario de paquetes, boletines del proveedor y configuración efectiva. Una versión visible puede omitir un parche retroportado."],
        ["Priorizar con contexto", "Considera exposición, criticidad, datos tratados y controles compensatorios. Registra explícitamente qué sigue pendiente de verificación."]
      ], "Si el informe indica un servicio inesperado, revisa su responsable, la línea base y las reglas efectivas de acceso."),
      lesson("Pruebas de control e informe", "Transforma evidencias en acciones de corrección verificables.", [
        ["Pruebas de cortafuegos", "Compara las reglas aprobadas con las efectivas. Usa comprobaciones de acceso esperado y de denegación acordadas con el responsable."],
        ["Estructura del hallazgo", "Incluye activo, criterio, condición observada, evidencia, impacto, remediación y responsable. Define qué prueba permite cerrar el hallazgo."],
        ["Comunicación", "Resume para dirección el impacto y las decisiones pendientes. Conserva los detalles técnicos necesarios en un anexo de acceso restringido."]
      ], "Un hallazgo por filtrado demasiado amplio se cierra cuando la regla efectiva y la nueva prueba confirman la corrección.")
    ],
    quiz: [
      q("Detectas un activo fuera del alcance. ¿Cómo procedes?", 0, "Cualquier ampliación requiere autorización previa a las comprobaciones.", "Solicitar una ampliación autorizada antes de probarlo", "Incluirlo si parece relacionado", "Ampliar al segmento completo", "Marcarlo como verificado"),
      q("¿Qué ayuda a comprobar un posible falso positivo de versión?", 1, "Un parche retroportado puede corregir el problema sin el cambio de versión esperado.", "El nombre del auditor", "El inventario de parches y el boletín del proveedor", "El número de alertas", "La fecha de exportación"),
      q("Dos hallazgos tienen la misma severidad técnica. ¿Qué ayuda a priorizar?", 2, "El contexto operativo distingue prioridades aun con una severidad técnica similar.", "El orden alfabético", "La longitud del informe", "La exposición y criticidad del activo", "La herramienta que detectó el aviso"),
      q("¿Qué permite cerrar un hallazgo de filtrado?", 0, "La nueva prueba verifica que la configuración efectiva cumple el criterio acordado.", "Revisar la regla y repetir la comprobación acordada", "Asignar una fecha de trabajo", "Actualizar el título del hallazgo", "Recibir una confirmación verbal"),
      q("¿Cómo compartes evidencia con datos personales innecesarios?", 3, "Un extracto minimizado y un original de acceso restringido reducen la exposición.", "Adjuntar el original al resumen", "Cambiar el formato", "Publicar un enlace a los registros", "Compartir un extracto minimizado y restringir el original")
    ],
    lab: {
      title: "Valida un hallazgo de auditoría", time: 10,
      intro: "Un informe reúne hallazgos de distinta confianza. Decide qué corregir, qué comprobar y cómo cerrar la revisión.",
      evidence: ["Alcance   ·   Portal A y Servidor B", "Portal A   ·   aviso basado solo en la versión visible", "Servidor B   ·   acceso de gestión desde invitados, verificado", "Impresora C   ·   fuera de alcance"],
      steps: [
        q("Con estos datos, ¿qué priorizas?", 1, "La exposición de gestión desde invitados cuenta con evidencia. El aviso del portal aún se debe verificar.", "El aviso del portal como confirmado", "El acceso de invitados a la gestión del Servidor B", "La impresora ajena al alcance"),
        q("¿Cómo compruebas el aviso del portal?", 0, "El inventario y el boletín del proveedor aportan información adicional a la versión visible.", "Contrastar el inventario de parches con el boletín", "Descartarlo por su origen automático", "Confirmarlo por la fecha del informe"),
        q("¿Qué criterio de cierre propones para el Servidor B?", 2, "Comprueba que el acceso indebido se bloquea y el legítimo sigue disponible.", "Asignar un responsable", "Renombrar la regla de red", "Guardar pruebas de denegación desde invitados y de acceso desde gestión")
      ]
    }
  },
  {
    code: "MF0488_3", title: "Gestión de incidentes de seguridad informática", short: "Gestión de incidentes",
    icon: "activity", color: "coral", center: 80, company: 27,
    summary: "Correlaciona alertas, contiene incidentes y conserva evidencias.",
    lessons: [
      lesson("IDS, IPS y análisis de alertas", "Reconoce patrones que justifican una investigación.", [
        ["Detección y prevención", "Un IDS detecta y alerta. Un IPS puede bloquear tráfico según su configuración y su posición en la red. Comprueba falsos positivos con muestras representativas."],
        ["Indicios de código malicioso", "Revisa alertas del endpoint, procesos desconocidos y cambios masivos de archivos. Contrasta las señales con tareas autorizadas, como copias o despliegues."],
        ["Correlación", "Normaliza las horas y relaciona activos, cuentas y orígenes. Registra qué se sabe, la fuente y qué sigue sin confirmar."]
      ], "Fallos de autenticación seguidos de un acceso y cambios anómalos en el mismo equipo justifican examinar las señales conjuntamente."),
      lesson("Contención, escalado y comunicación", "Limita el impacto y coordina una respuesta proporcionada.", [
        ["Clasificación", "Determina qué servicios se ven afectados, si la actividad continúa y cuánta confianza tienes. Usa el plan interno para asignar severidad y responsable."],
        ["Contención", "Según el caso, aísla el equipo o revoca una sesión comprometida siguiendo el procedimiento. Coordina los efectos sobre operaciones y evidencias."],
        ["Notificación", "Comunica hechos, impacto conocido, acciones y hora de próxima actualización. El equipo designado evalúa las comunicaciones externas aplicables."]
      ], "Un parte breve indica qué activo se ve afectado, qué contención se aplicó y quién coordina la respuesta."),
      lesson("Evidencia forense y recuperación", "Preserva la cronología y valida el retorno a servicio.", [
        ["Cadena de custodia", "Registra qué se recoge, cuándo, de dónde, quién lo manipula y cómo se transfiere. Protege el original y usa hashes para comprobar la integridad de archivos recogidos."],
        ["Recuperación", "Corrige la causa identificada, restaura desde una fuente verificada y comprueba integridad, disponibilidad y controles antes de reabrir."],
        ["Lecciones aprendidas", "Revisa qué señales funcionaron, dónde hubo demoras y qué cambios necesitan responsable y fecha."]
      ], "Distingue en la cronología el primer evento observado, la primera alerta y la declaración del incidente.")
    ],
    quiz: [
      q("¿Qué función distingue típicamente a un IPS de un IDS?", 0, "El IPS puede intervenir activamente si está configurado y situado para ello.", "Bloquear tráfico según reglas", "Validar copias", "Cifrar todas las comunicaciones", "Sustituir los registros"),
      q("¿Qué ayuda a correlacionar registros de dos sistemas?", 1, "La hora y los identificadores comunes permiten reconstruir una secuencia.", "El orden de sus archivos", "Hora normalizada, activo e identificadores relacionados", "El color de cada alerta", "El tamaño del registro"),
      q("¿Qué aporta trazabilidad a una evidencia digital?", 2, "La cadena de custodia registra las transferencias y el hash ayuda a comprobar integridad.", "Editar el original", "Renombrarla sin registro", "Anotar transferencias y verificar el hash de la copia", "Compartir el original de forma general"),
      q("¿Qué compruebas antes de volver a producción?", 3, "Verifica la funcionalidad y los controles tras tratar la causa.", "Que terminó el turno", "Que el informe tiene título", "Que se han silenciado todas las alertas", "Que funcionan el servicio restaurado y sus controles"),
      q("¿Qué indicas en la primera actualización interna?", 0, "La comunicación permite coordinarse con hechos comprobados y un próximo punto de seguimiento.", "Hechos, impacto conocido, medidas y próxima actualización", "La atribución definitiva del origen", "Todos los datos de usuarios", "La conclusión forense")
    ],
    lab: {
      title: "Responde a una alerta de endpoint", time: 12,
      intro: "Aparecen cambios masivos de archivos y una alerta en un equipo de oficina. Decide cómo contener, preservar evidencia y recuperar.",
      evidence: ["09:12   ·   DOC-07 modifica cientos de archivos compartidos", "09:13   ·   alerta de proceso sospechoso en DOC-07", "09:15   ·   el equipo confirma que no había cambios programados", "09:17   ·   copia de anoche disponible y pendiente de validar"],
      steps: [
        q("La actividad sigue en curso. ¿Qué priorizas?", 0, "La contención limita el impacto en curso y el escalado coordina las decisiones.", "Aislar DOC-07 según el procedimiento y escalar", "Esperar al informe semanal", "Conectar más recursos al equipo"),
        q("¿Cómo preservas la evidencia?", 1, "Documentar la recogida y la custodia conserva el contexto para su posterior revisión.", "Copiarla a una carpeta de uso general", "Recoger los registros autorizados y anotar origen, hora, custodia e integridad", "Eliminar duplicados del original"),
        q("¿Qué paso corresponde a la recuperación?", 2, "El retorno seguro requiere una fuente fiable y verificación funcional y de seguridad.", "Reabrir en cuanto exista una copia", "Reiniciar y cerrar el caso", "Validar la copia, tratar la causa y verificar controles antes de reabrir")
      ]
    }
  },
  {
    code: "MF0489_3", title: "Sistemas seguros de acceso y transmisión de datos", short: "Acceso y transmisión seguros",
    icon: "key", color: "mint", center: 54, company: 18,
    summary: "Relaciona cifrado, certificados, VPN y acceso remoto con sus usos.",
    lessons: [
      lesson("Cifrado, hash y firmas", "Distingue cada mecanismo por la propiedad que protege.", [
        ["Cifrado simétrico y asimétrico", "El cifrado simétrico usa un secreto compartido. La criptografía asimétrica usa un par de claves. Muchos protocolos combinan ambos enfoques al autenticar, establecer secretos y proteger el tráfico."],
        ["Hash", "Un hash resume una entrada de forma determinista. Comparado con un valor fiable, ayuda a detectar cambios. Un código de autenticación de mensajes añade una clave compartida."],
        ["Firma digital", "La clave privada genera la firma y la pública permite verificarla. La firma aporta evidencia de integridad y autenticidad cuando confías en el vínculo entre la clave pública y la identidad."]
      ], "Una firma permite verificar que el documento conserva su contenido y que lo firmó quien controla la clave privada asociada."),
      lesson("Certificados e infraestructura de clave pública", "Comprueba la identidad y gestiona el ciclo de vida del certificado.", [
        ["Cadena de confianza", "Una autoridad certificadora firma certificados. El cliente valida la cadena hasta un ancla de confianza y comprueba la identidad, la vigencia y la política aplicable."],
        ["Identidad del servicio", "En HTTPS, el certificado debe corresponder al nombre solicitado. Una cadena válida puede acompañar a un certificado emitido para otro servicio."],
        ["Ciclo de vida", "Mantén inventario de certificados, caducidades y responsables. Planifica renovación, revocación y sustitución ante un compromiso de clave."]
      ], "Un certificado en fecha para archivos.sede.example genera un aviso si el cliente solicita portal.sede.example y el certificado no cubre ese nombre."),
      lesson("TLS, VPN/IPsec y SSH", "Elige el canal según el tipo de comunicación y su alcance.", [
        ["TLS para aplicaciones", "HTTPS usa TLS para proteger el canal entre cliente y servidor. SSL es un predecesor obsoleto. Valida el certificado y usa los perfiles de TLS aprobados."],
        ["VPN e IPsec", "Una VPN crea un canal protegido entre extremos. IPsec protege tráfico IP según su configuración. Limita las redes y servicios alcanzables a lo necesario."],
        ["SSH para administración", "SSH protege una sesión de administración remota. Verifica la identidad del servidor, usa credenciales individuales y limita el acceso privilegiado."]
      ], "Una VPN sitio a sitio puede unir subredes autorizadas de dos sedes. SSH se ajusta a la administración remota de una máquina concreta.")
    ],
    quiz: [
      q("¿Qué verifica la autoría con una clave pública fiable?", 1, "La firma vincula el contenido con la clave privada y la clave pública permite verificarlo.", "Un permiso de lectura", "Una firma digital", "Un hash incluido en el propio documento", "Una copia comprimida"),
      q("El certificado es válido pero pertenece a otro dominio. ¿Qué procede?", 2, "La identidad debe cubrir el nombre solicitado por el cliente.", "Aceptarlo por estar en fecha", "Cambiar el reloj local", "Confirmar el nombre y corregir certificado o destino", "Ignorarlo en la red interna"),
      q("¿Qué tecnología encaja con una VPN sitio a sitio para proteger tráfico IP?", 0, "IPsec aplica protección al tráfico IP seleccionado por sus políticas.", "IPsec", "Firma de documentos", "Hash de archivos", "Certificado sin protocolo de transporte"),
      q("¿Qué compruebas ante una clave de host SSH inesperada?", 3, "Una fuente de confianza permite validar la identidad del servidor esperado.", "El tamaño de la terminal", "El tiempo de respuesta", "El nombre del usuario local", "La clave de host por un canal de confianza"),
      q("¿Qué custodia quien firma?", 0, "La clave privada permite generar firmas y debe permanecer protegida.", "La clave privada", "El nombre de la autoridad", "La clave pública", "El documento ya firmado")
    ],
    lab: {
      title: "Revisa un portal con HTTPS", time: 9,
      intro: "El navegador alerta de un problema de identidad en un portal interno. Identifica la causa y verifica la corrección.",
      evidence: ["URL solicitada   ·   portal.sede.example", "Identidad certificada   ·   archivos.sede.example", "Cadena de confianza   ·   válida", "Vigencia   ·   certificado dentro de fecha"],
      steps: [
        q("¿Qué explica el aviso?", 1, "La vigencia y la confianza no resuelven la discrepancia entre nombres.", "La autoridad certificadora ha caducado", "El certificado no cubre el nombre solicitado", "Hay exactamente un día de desfase en el reloj"),
        q("Si la URL solicitada es la oficial, ¿cómo corriges el problema?", 2, "El servidor debe presentar un certificado válido para el nombre solicitado.", "Repartir la clave privada a los usuarios", "Aceptar manualmente el aviso en cada cliente", "Instalar un certificado válido que cubra portal.sede.example"),
        q("¿Qué verificas al cerrar el cambio?", 0, "Verifica la identidad esperada y la conexión real desde el punto de vista del cliente.", "Nombre, cadena, vigencia y conexión TLS desde un cliente representativo", "Solo que carga una página", "La fecha del certificado anterior")
      ]
    }
  },
  {
    code: "MF0490_3", title: "Gestión de servicios en el sistema informático", short: "Gestión de servicios",
    icon: "servers", color: "gold", center: 80, company: 27,
    summary: "Supervisa servicios, almacenamiento, usuarios y registros.",
    lessons: [
      lesson("Usuarios, procesos y línea base", "Da seguimiento a las identidades y procesos que sostienen el servicio.", [
        ["Ciclo de vida de las cuentas", "Gestiona altas, cambios y bajas. Revisa los permisos por función y audita cuentas de servicio y cuentas privilegiadas."],
        ["Procesos y dependencias", "Relaciona cada proceso con su servicio, responsable, identidad y dependencias. Compara los cambios de consumo o actividad con una línea base."],
        ["Operación segura", "Usa cuentas de servicio de privilegio mínimo. Planifica rotación de credenciales según la política y prueba los cambios con un plan de reversión."]
      ], "Si un servicio deja de arrancar tras un cambio de usuario, comprueba su identidad efectiva, permisos y dependencias."),
      lesson("Almacenamiento y monitorización", "Cruza métricas de recursos con señales de mala calidad de servicio.", [
        ["Capacidad", "Controla el uso, el crecimiento y otros recursos que pueden agotarse, como los inodos cuando correspondan. Define umbrales antes de llegar a la saturación."],
        ["Métricas", "Combina disponibilidad, latencia, errores y saturación. Interpreta cada cambio frente a la carga habitual y a los cambios recientes."],
        ["Registros", "Centraliza los registros necesarios, protege su integridad y limita el acceso. Define qué conservar, durante cuánto tiempo y qué eventos requieren una alerta."]
      ], "Un proceso puede seguir activo y fallar al escribir. Correlaciona el uso de disco con errores de escritura y latencia."),
      lesson("Servicios de red y verificación operativa", "Comprueba la función que el usuario necesita y sus dependencias.", [
        ["DNS, DHCP y NTP", "DNS resuelve nombres, DHCP asigna parámetros de red y NTP sincroniza relojes. Inventaría y protege cada servicio según sus necesidades y dependencias."],
        ["Verificación por capas", "Comprueba el estado del proceso, la conectividad autorizada y la operación final desde un cliente de prueba. Relaciona el resultado con los registros."],
        ["Gestión del cambio", "Conserva configuraciones aprobadas y documenta cada intervención. Si reviertes un cambio, repite la prueba funcional y registra el resultado."]
      ], "Si un servicio abre por dirección y falla por nombre, comprueba la resolución DNS y su configuración antes de reiniciarlo.")
    ],
    quiz: [
      q("El proceso está activo, pero hay errores para el usuario. ¿Qué prueba haces?", 2, "Una verificación funcional comprueba el recorrido real del usuario.", "Contar procesos", "Consultar otra vez el estado", "Ejecutar una operación desde un cliente y revisar registros", "Esperar al final del turno"),
      q("¿Qué servicio facilita comparar la hora de registros de distintos equipos?", 1, "NTP sincroniza relojes y ayuda a correlacionar eventos.", "DHCP", "NTP", "DNS", "SSH"),
      q("¿Qué haces con una cuenta de una persona que causó baja?", 3, "La baja documentada evita accesos obsoletos y conserva la trazabilidad.", "Reasignarla", "Dejarla hasta la auditoría", "Compartirla con el responsable", "Revocar el acceso y registrar la baja"),
      q("Un volumen crece rápido. ¿Qué compruebas además del porcentaje ocupado?", 0, "La tendencia permite anticipar la saturación y planificar una intervención.", "La tasa de crecimiento y el margen hasta el umbral", "El nombre del volumen", "El número de operadores", "La antigüedad de la pantalla"),
      q("¿Qué métricas describen mejor la degradación que percibe el usuario?", 2, "Latencia y errores cuantifican el deterioro de la operación que realiza el usuario.", "Número de activos inventariados", "Rotación de contraseñas", "Latencia y tasa de errores de operaciones representativas", "Capacidad nominal de CPU")
    ],
    lab: {
      title: "Diagnostica un servicio degradado", time: 10,
      intro: "El portal interno funciona a ratos. Interpreta las métricas y elige una intervención que conserve los registros.",
      evidence: ["Proceso web   ·   activo", "Latencia p95   ·   2.350 ms (habitual: 180 ms)", "Volumen de registros   ·   98 % y creciendo", "Registro del servicio   ·   errores repetidos de escritura"],
      steps: [
        q("¿Qué hipótesis explica mejor las señales?", 2, "El uso de disco y los errores de escritura apuntan a una causa común.", "DNS ha fallado en todos los equipos", "El proceso web está detenido", "La falta de espacio afecta a las escrituras del servicio"),
        q("¿Qué intervención inicial eliges?", 0, "Una intervención aprobada recupera margen y permite preservar registros necesarios.", "Rotar o ampliar según el procedimiento, conservando los registros necesarios", "Eliminar todos los registros activos", "Desactivar la monitorización"),
        q("¿Cómo verificas la recuperación?", 1, "La prueba funcional y las métricas muestran el efecto real sobre el servicio.", "Mirar solo el estado del proceso", "Repetir una operación y comparar latencia, errores y uso de disco", "Consultar solo el tamaño del volumen")
      ]
    }
  }
];
