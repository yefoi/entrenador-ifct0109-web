"use strict";

const paths = {
  shield:'<path d="M12 22s7-3.6 7-10V5l-7-3-7 3v7c0 6.4 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/>',
  book:'<path d="M12 6c-2-2-6-3-9-2v15c3-1 7 0 9 2 2-2 6-3 9-2V4c-3-1-7 0-9 2Zm0 0v15"/>',
  lab:'<path d="M9 3h6M10 3v7l-5 8a1 1 0 0 0 1 3h12a1 1 0 0 0 1-3l-5-8V3M8 15h8"/>',
  clipboard:'<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1" fill="var(--icon-bg,none)"/><path d="M9 12h6m-6 4h6"/>',
  chart:'<path d="M4 4v16h16M8 16v-4m5 4V8m5 8v-6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  key:'<circle cx="8" cy="9" r="4"/><path d="m11 12 8 8m-5-5 2-2m1 5 2-2"/>',
  servers:'<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01m5-9h5m-5 9h5"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  terminal:'<path d="m5 7 5 5-5 5m8 0h6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  trophy:'<path d="M8 4h8v6a4 4 0 0 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 1h8"/>'
};

function icon(name) {
  return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + "</svg>";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

const root = document.querySelector("#main");
const storageKey = "entrenador-ifct0109-v1";
const activitiesPerModule = 5;
const passThreshold = 60;
const courseByCode = new Map(modules.map(module => [module.code, module]));
const assessmentKeys = [...courseByCode.keys(), "final"];
const navItems = [
  ["inicio", "home", "Inicio"],
  ["modulos", "book", "Módulos"],
  ["practicas", "lab", "Prácticas"],
  ["bandit", "terminal", "Retos Linux"],
  ["evaluaciones", "clipboard", "Evaluaciones"],
  ["progreso", "chart", "Mi progreso"]
];
let storageWorks = true;

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return {
      lessons: saved?.lessons ?? {},
      labs: saved?.labs ?? {},
      scores: saved?.scores ?? {},
      linux: saved?.linux ?? {}
    };
  } catch {
    return { lessons: {}, labs: {}, scores: {}, linux: {} };
  }
}

let progress = readProgress();
let session = null;

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    storageWorks = false;
  }
  updateHeader();
}

function pathTo(module, suffix = "") {
  return "#modulo/" + module.code + suffix;
}

function lessonDone(module, index) {
  return Boolean(progress.lessons[module.code + "/" + index]);
}

function moduleCounts(module) {
  const lessons = module.lessons.filter((_, index) => lessonDone(module, index)).length;
  const lab = progress.labs[module.code] === true;
  const score = progress.scores[module.code];
  return { lessons, lab, score, total: lessons + Number(lab) + Number(score >= passThreshold) };
}

function progressSummary() {
  const counts = modules.map(moduleCounts);
  const total = modules.length * activitiesPerModule;
  const done = counts.reduce((sum, item) => sum + item.total, 0);
  return {
    total, done, percent: Math.round(done / total * 100),
    completedModules: counts.filter(count => count.total === activitiesPerModule).length,
    labs: counts.filter(count => count.lab).length
  };
}

function updateHeader() {
  document.querySelector("#top-progress").textContent = progressSummary().percent + "% completado";
}

function pill(text, style = "") {
  return '<span class="pill ' + style + '">' + text + "</span>";
}

function emblem(module, size = "") {
  return '<span class="emblem ' + module.color + ' ' + size + '">' + icon(module.icon) + "</span>";
}

function bar(value, label) {
  return '<progress class="bar" value="' + value + '" max="100" aria-label="' + label + '">' + value + "%</progress>";
}

function header(label, title, summary) {
  return '<header class="page-title"><p class="eyebrow">' + label + '</p><h1>' + title + '</h1><p>' + summary + '</p></header>';
}

function moduleCard(module) {
  const {total} = moduleCounts(module);
  const status = total === activitiesPerModule
    ? pill("Completado", "success")
    : pill(total ? "En curso" : "Por empezar");
  return '<article class="card module-card"><div class="card-top">' + emblem(module) + status +
    '</div><p class="module-code">' + module.code + '</p><h3><a href="' + pathTo(module) + '">' + module.title +
    '</a></h3><p class="muted">' + module.summary + '</p><div class="card-progress"><span>' + total + ' de 5 actividades</span>' +
    bar(total / activitiesPerModule * 100, "Avance en " + module.short) + '</div><a class="button secondary full" href="' +
    pathTo(module) + '">' + (total ? "Abrir módulo" : "Explorar módulo") + '</a></article>';
}

function nextActivity() {
  const module = modules.find(item => moduleCounts(item).total < activitiesPerModule);
  if (!module) return { url: "#test/final", label: "Hacer el simulacro final" };
  const index = module.lessons.findIndex((_, i) => !lessonDone(module, i));
  const suffix = index >= 0 ? "/leccion/" + index : moduleCounts(module).lab ? "/test" : "/practica";
  return {
    url: pathTo(module, suffix),
    label: progressSummary().done ? "Continuar aprendizaje" : "Empezar a entrenar"
  };
}

function stat(symbol, color, value, label) {
  return '<div class="stat card"><span class="emblem ' + color + '">' + icon(symbol) +
    '</span><div><strong>' + value + '</strong><span>' + label + "</span></div></div>";
}

function home() {
  const stats = progressSummary();
  const next = nextActivity();
  return '<section class="hero"><div class="hero-copy"><p class="eyebrow"><span></span> CURSO IFCT0109</p>' +
    '<h1>Entrena en seguridad<br class="desktop-break"> informática</h1><p>Estudia el temario, resuelve casos defensivos y comprueba lo que has aprendido.</p>' +
    '<a class="button hero-button" href="' + next.url + '">' + next.label + '</a></div></section>' +
    '<div class="stats-grid" aria-label="Resumen del progreso">' +
    stat("layers", "blue", stats.completedModules + " / 5", "Módulos completados") +
    stat("lab", "mint", stats.labs + " / 5", "Prácticas resueltas") +
    stat("chart", "violet", stats.percent + "%", "Progreso del itinerario") + '</div>' +
    '<section><div class="section-head"><div><h2>Itinerario de aprendizaje</h2><p>Los cinco módulos del curso, con una práctica y una evaluación en cada uno.</p></div>' +
    '<a class="text-link" href="#modulos">Ver módulos</a></div><div class="module-grid">' + modules.map(moduleCard).join("") +
    '</div></section><section class="featured card"><div class="emblem blue">' + icon("terminal") +
    '</div><div><h2>Retos de Linux</h2><p>Practica comandos, SSH y casos de guardia en una terminal simulada.</p></div>' +
    '<a class="button secondary" href="#bandit">Abrir laboratorio</a></section>' +
    '<section class="featured card"><div class="emblem gold">' + icon("clipboard") +
    '</div><div><h2>Simulacro final</h2><p>Repasa los cinco módulos en una sesión de diez preguntas.</p></div>' +
    '<a class="button secondary" href="#test/final">Hacer el simulacro</a></section>';
}

function moduleList() {
  return header("Aprendizaje", "Módulos del curso", "Explora en orden o elige el tema que quieras repasar.") +
    '<div class="module-grid">' + modules.map(moduleCard).join("") + "</div>";
}

function row(symbol, title, description, url, action, status = "") {
  return '<li class="resource-row"><span class="resource-icon">' + icon(symbol) + '</span><div class="resource-body"><h3><a href="' + url + '">' + title +
    '</a></h3><p>' + description + '</p></div>' + status + '<a class="button secondary" href="' + url + '" aria-label="' +
    action + ': ' + title + '">' + action + '</a></li>';
}

function breadcrumb(label, target, current) {
  return '<nav class="breadcrumb" aria-label="Ruta de navegación"><a href="' + target + '">' + label + '</a><span aria-hidden="true">/</span><span>' + current + '</span></nav>';
}

function modulePage(module) {
  const count = moduleCounts(module);
  return breadcrumb("Módulos", "#modulos", module.code) +
    '<div class="module-banner card"><div>' + emblem(module, "large") +
    '<p class="eyebrow">' + module.code + '</p><h1>' + module.title + '</h1><p>' + module.summary +
    '</p><span class="course-hours">' + icon("clock") + module.center + ' h en centro · ' + module.company +
    ' h en empresa según el guion</span></div><div class="module-overview"><strong>' + count.total +
    ' de 5</strong><span>actividades completadas</span>' + bar(count.total * 20, "Avance del módulo") + '</div></div>' +
    '<section class="card resource-card"><h2>Lecciones</h2><ul>' +
    module.lessons.map((item, index) => row("book", item.title, item.description, pathTo(module, "/leccion/" + index), "Leer", lessonDone(module, index) ? pill("Leída", "success") : "")).join("") +
    '</ul></section><section class="card resource-card"><h2>Práctica y evaluación</h2><ul>' +
    row("lab", module.lab.title, module.lab.steps.length + " decisiones · " + module.lab.time + " min", pathTo(module, "/practica"), "Practicar", count.lab ? pill("Resuelta", "success") : "") +
    row("clipboard", "Evaluación del módulo", module.quiz.length + " preguntas · corrección al finalizar", pathTo(module, "/test"), "Evaluar", count.score === undefined ? "" : pill("Mejor " + count.score + "%", count.score >= passThreshold ? "success" : "")) +
    "</ul></section>";
}

function lessonPage(module, index) {
  const item = module.lessons[index];
  const done = lessonDone(module, index);
  const next = index + 1 < module.lessons.length ? "/leccion/" + (index + 1) : "/practica";
  return breadcrumb(module.short, pathTo(module), "Lección " + (index + 1)) +
    '<article class="card reading"><p class="eyebrow">' + module.code + ' · Lección ' + (index + 1) + " de " + module.lessons.length +
    '</p><h1>' + item.title + '</h1><p class="intro">' + item.description + "</p>" +
    item.sections.map(([title, paragraph]) => '<section><h2>' + title + '</h2><p>' + paragraph + '</p></section>').join("") +
    '<aside class="example"><span class="emblem blue">' + icon("terminal") + '</span><div><h2>Ejemplo aplicado</h2><p>' + item.example + '</p></div></aside>' +
    '<div class="actions"><p class="success-text" id="lesson-status" aria-live="polite">' + (done ? "Lección completada" : "") +
    '</p><button class="button primary" data-complete="' + index + '"' + (done ? " hidden" : "") + '>Marcar como leída</button><a class="button ' +
    (done ? "primary" : "secondary") + '" href="' + pathTo(module, next) + '">' + (next === "/practica" ? "Ir a la práctica" : "Siguiente lección") + '</a></div></article>';
}

function labList() {
  return header("Prácticas", "Casos de seguridad", "Interpreta evidencias simuladas y toma decisiones defensivas. Recibirás una explicación en cada paso.") +
    '<div class="module-grid">' + modules.map(module => '<article class="card activity-card"><div class="card-top">' +
    emblem(module) + pill(moduleCounts(module).lab ? "Resuelta" : module.lab.time + " min", moduleCounts(module).lab ? "success" : "") +
    '</div><p class="module-code">' + module.code + '</p><h3>' + module.lab.title + '</h3><p class="muted">' + module.lab.intro +
    '</p><a class="button secondary full" href="' + pathTo(module, "/practica") + '">Abrir práctica</a></article>').join("") + "</div>";
}

function testsList() {
  return header("Evaluaciones", "Pon a prueba lo aprendido", "Cada módulo tiene su propia prueba. El simulacro final combina preguntas de todo el itinerario.") +
    '<section class="featured card first-feature"><div class="emblem gold">' + icon("trophy") +
    '</div><div><h2>Simulacro final</h2><p>10 preguntas · ' +
    (progress.scores.final === undefined ? "2 por módulo" : "Mejor resultado " + progress.scores.final + "%") +
    '</p></div><a class="button primary" href="#test/final">Hacer el simulacro</a></section>' +
    '<section class="card resource-card"><h2>Evaluación por módulo</h2><ul>' +
    modules.map(module => row("clipboard", module.short, module.code + " · 5 preguntas", pathTo(module, "/test"), "Empezar",
      progress.scores[module.code] === undefined ? "" : pill("Mejor " + progress.scores[module.code] + "%", progress.scores[module.code] >= passThreshold ? "success" : ""))).join("") + '</ul></section>';
}

function progressPage() {
  const stats = progressSummary();
  return header("Seguimiento", "Mi progreso", "Tu avance se guarda en este navegador. Puedes volver a las actividades para repasar.") +
    '<section class="card tracking"><div><h2>Avance del itinerario</h2><p>' + stats.done + " de " + stats.total +
    ' actividades completadas</p></div><strong>' + stats.percent + '%</strong>' + bar(stats.percent, "Progreso total") + '</section>' +
    '<section class="card resource-card"><h2>Avance por módulo</h2><ul>' +
    modules.map(module => {
      const {lessons, lab, score, total} = moduleCounts(module);
      return row(module.icon, module.short, lessons + '/3 lecciones · Práctica ' + (lab ? "resuelta" : "pendiente") +
        ' · ' + (score === undefined ? "Evaluación pendiente" : "Evaluación " + score + "%"), pathTo(module), "Abrir", pill(total + " / 5"));
    }).join("") + '</ul></section><section class="card tracking progress-note"><div><h2>Simulacro final</h2><p>' +
    (progress.scores.final === undefined ? "Pendiente" : "Mejor resultado " + progress.scores.final + "%") +
    '</p></div><a class="button secondary" href="#test/final">Abrir simulacro</a></section>' +
    '<section class="card tracking progress-note"><div><h2>Retos de Linux</h2><p>' + linuxLab.summary(progress.linux) +
    '</p></div><a class="button secondary" href="#bandit">Abrir laboratorio</a></section>' + linuxLab.skillProgress(progress.linux);
}

function coursePage() {
  return header("IFCT0109 · Curso 26/2122", "Sobre el curso", "Entrenador de repaso basado en el guion de Seguridad informática.") +
    '<article class="card reading"><section><h2>Guion de referencia</h2><p>Guion del curso IFCT0109 de la Comunidad de Madrid, págs. 1–3. La ruta sigue los cinco módulos del guion, de MF0486_3 a MF0490_3.</p>' +
    '<p>El curso comprende 500 horas, con 374 en el centro y 126 en empresa. El guion recoge un taller adicional de habilidades sociales de 10 horas y 30 horas de prevención de riesgos laborales fuera del horario lectivo.</p></section>' +
    '<section><h2>Criterio de avance del entrenador</h2><p>Cuenta cada lección marcada como leída, cada práctica resuelta y cada evaluación de módulo con al menos un 60 %. El simulacro final queda registrado aparte. Estas puntuaciones son de autoevaluación.</p></section>' +
    '<section><h2>Referencias técnicas</h2><ul class="reference-list">' +
    '<li><a href="https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final">NIST SP 800-53, controles de seguridad y privacidad</a></li>' +
    '<li><a href="https://csrc.nist.gov/pubs/sp/800/61/r3/final">NIST SP 800-61 Rev. 3, respuesta a incidentes</a></li>' +
    '<li><a href="https://www.rfc-editor.org/info/rfc9846/">RFC 9846, protocolo TLS 1.3</a></li>' +
    '</ul></section></article>';
}

function shuffled(items) {
  const copy = [...items];
  for (let position = copy.length - 1; position > 0; position--) {
    const index = Math.floor(Math.random() * (position + 1));
    [copy[position], copy[index]] = [copy[index], copy[position]];
  }
  return copy;
}

function quizQuestions(module) {
  const source = module
    ? module.quiz.map(item => ({ ...item, module }))
    : modules.flatMap(entry => shuffled(entry.quiz).slice(0, 2).map(item => ({ ...item, module: entry })));
  return shuffled(source).map(item => {
    const options = shuffled(item.options.map((label, index) => ({ label, correct: index === item.correct })));
    return { ...item, options: options.map(option => option.label), correct: options.findIndex(option => option.correct) };
  });
}

function choices(item, selected, locked) {
  return '<div class="choices">' + item.options.map((option, index) => {
    const markedCorrect = locked && index === item.correct;
    const markedWrong = locked && index === selected && index !== item.correct;
    const className = markedCorrect ? " correct" : markedWrong ? " incorrect" : "";
    return '<label class="choice' + className + '"><input type="radio" name="answer" value="' + index + '"' +
      (index === selected ? " checked" : "") + (locked ? " disabled" : "") + '><span class="letter">' +
      String.fromCharCode(65 + index) + '</span><span>' + escapeHtml(option) + '</span>' +
      (markedCorrect ? '<span class="option-status">Correcta</span>' : markedWrong ? '<span class="option-status">Tu respuesta</span>' : "") + '</label>';
  }).join("") + "</div>";
}

function startSession(type, module) {
  const id = module?.code ?? "final";
  const key = type + "/" + id;
  if (session?.key === key) return session;
  session = {
    key, type, id, index: 0, answers: [], selection: undefined, locked: false, finished: false,
    questions: type === "lab" ? module.lab.steps : quizQuestions(module)
  };
  return session;
}

function evidence(module) {
  return '<aside class="evidence" aria-label="Evidencias de la práctica"><p>' + icon("terminal") +
    ' Evidencias simuladas</p><ul>' + module.lab.evidence.map(line => "<li>" + escapeHtml(line) + "</li>").join("") + "</ul></aside>";
}

function exercisePage(type, module) {
  const state = startSession(type, module);
  const isLab = type === "lab";
  const title = isLab ? module.lab.title : module ? "Evaluación del módulo" : "Simulacro final";
  const base = module ? pathTo(module) : "#evaluaciones";
  const crumb = breadcrumb(module?.short ?? "Evaluaciones", base, isLab ? "Práctica" : title);
  if (state.finished) return crumb + resultsPage(module);
  const item = state.questions[state.index];
  const total = state.questions.length;
  const intro = isLab ? module.lab.intro : (module ? module.short + " · " : "") + "Verás la corrección al finalizar.";
  const counter = (isLab ? "Decisión " : "Pregunta ") + (state.index + 1) + " de " + total;
  const feedback = state.locked ? '<div class="feedback ' + (state.selection === item.correct ? "good" : "review") +
    '" tabindex="-1" id="feedback"><strong>' + (state.selection === item.correct ? "Decisión acertada" : "Revisa esta decisión") +
    '</strong><p>' + escapeHtml(item.explanation) + '</p></div>' : "";
  return crumb + header(isLab ? "Práctica defensiva" : module?.code ?? "Evaluación general", title, intro) +
    '<div class="exercise-layout' + (isLab ? " with-evidence" : "") + '">' + (isLab ? evidence(module) : "") +
    '<form class="card question" id="exercise"><div class="question-counter"><span>' + counter + '</span>' +
    bar((state.index + 1) / total * 100, counter) + '</div><fieldset><legend id="question-prompt" tabindex="-1">' +
    escapeHtml(item.prompt) + '</legend>' + choices(item, state.selection, state.locked) + '</fieldset>' + feedback +
    '<div class="actions exercise-actions">' +
    (!isLab && state.index > 0 ? '<button class="button secondary" type="button" data-back>Anterior</button>' : "") +
    '<button class="button primary" type="submit"' + (state.selection === undefined ? " disabled" : "") + '>' +
    (isLab ? state.locked ? state.index + 1 === total ? "Ver resultado" : "Siguiente decisión" : "Comprobar decisión" :
      state.index + 1 === total ? "Finalizar evaluación" : "Siguiente pregunta") +
    '</button></div></form></div>';
}

function resultsPage(module) {
  const {type, answers, questions} = session;
  const isLab = type === "lab";
  const right = questions.filter((item, index) => item.correct === answers[index]).length;
  const percent = Math.round(right / questions.length * 100);
  const title = isLab ? right === questions.length ? "Práctica resuelta" : "Práctica revisada" : "Resultado de la evaluación";
  const sub = isLab
    ? right === questions.length ? "Has acertado las tres decisiones del caso." : "Repasa las decisiones y vuelve a intentarlo para completar la práctica."
    : percent >= passThreshold ? "Has alcanzado el objetivo de repaso del 60 %." : "Revisa las respuestas para preparar otro intento.";
  return '<section class="card results"><div class="emblem ' + (percent >= passThreshold ? "mint" : "gold") + '">' + icon("trophy") +
    '</div><div><h1>' + title + '</h1><p>' + sub + '</p></div><p class="score"><strong>' +
    (isLab ? right + "/" + questions.length : percent + "%") + '</strong><span>' + (isLab ? " decisiones acertadas" : right + " de " + questions.length + " aciertos") +
    '</span></p><div class="actions"><button class="button primary" data-retry>Volver a intentar</button><a class="button secondary" href="' +
    (module ? pathTo(module) : "#evaluaciones") + '">' + (module ? "Volver al módulo" : "Ver evaluaciones") + '</a></div></section>' +
    '<section class="card reading review-list"><h2>Revisión de respuestas</h2>' + questions.map((item, index) => {
      const correct = item.correct === answers[index];
      return '<article class="answer-review"><p class="module-code">' + (item.module?.code ?? module?.code) + " · " + (index + 1) +
        '</p><h3>' + escapeHtml(item.prompt) + '</h3><p class="' + (correct ? "success-text" : "review-text") +
        '"><strong>Tu respuesta</strong> · ' + escapeHtml(item.options[answers[index]]) + '</p>' +
        (correct ? "" : '<p><strong>Respuesta correcta</strong> · ' + escapeHtml(item.options[item.correct]) + '</p>') +
        '<p class="muted">' + escapeHtml(item.explanation) + '</p></article>';
    }).join("") + '</section>';
}

function activeRoute() {
  const [page = "inicio", code, subpage, value] = (location.hash.slice(1) || "inicio").split("/");
  return {page, code, subpage, value, module: courseByCode.get(code)};
}

function currentView(route) {
  const {page, module, subpage, value, code} = route;
  if (page === "modulos") return moduleList();
  if (page === "practicas") return labList();
  if (page === "bandit") return linuxLab.view(code, subpage, progress.linux);
  if (page === "evaluaciones") return testsList();
  if (page === "progreso") return progressPage();
  if (page === "curso") return coursePage();
  if (page === "test" && code === "final") return exercisePage("quiz");
  if (page === "modulo" && module) {
    if (subpage === "test") return exercisePage("quiz", module);
    if (subpage === "practica") return exercisePage("lab", module);
    const index = Number(value);
    if (subpage === "leccion" && /^\d+$/.test(value) && module.lessons[index]) return lessonPage(module, index);
    return modulePage(module);
  }
  return home();
}

function navSelection(route) {
  if (route.page === "modulo") {
    if (route.subpage === "test") return "evaluaciones";
    if (route.subpage === "practica") return "practicas";
    return "modulos";
  }
  if (route.page === "test") return "evaluaciones";
  return route.page;
}

function render(focus = "") {
  const route = activeRoute();
  const active = navSelection(route);
  root.innerHTML = currentView(route) + (storageWorks ? "" : '<p role="status" class="storage-note">El navegador ha bloqueado el almacenamiento. El progreso se conserva mientras esta pestaña siga abierta.</p>');
  document.querySelector("#primary-nav").innerHTML = navItems.map(([id, symbol, label]) =>
    '<a href="#' + id + '"' + (id === active ? ' aria-current="page"' : "") + '>' + icon(symbol) + '<span>' + label + '</span></a>'
  ).join("");
  updateHeader();
  if (route.page === "bandit") linuxLab.revealCurrentLevel();
  if (focus) (document.querySelector(focus) ?? root).focus({ preventScroll: true });
}

function routeChanged() {
  if (location.hash === "#main") {
    root.focus();
    return;
  }
  const route = activeRoute();
  const key = route.subpage === "practica" ? "lab/" + route.code :
    route.subpage === "test" || (route.page === "test" && route.code === "final") ? "quiz/" + route.code : "";
  if (session?.key !== key) session = null;
  render("#main");
  window.scrollTo(0, 0);
}

function finishSession() {
  const {id, type, questions, answers} = session;
  const right = questions.filter((item, index) => item.correct === answers[index]).length;
  const score = Math.round(right / questions.length * 100);
  if (type === "lab" && score === 100) progress.labs[id] = true;
  if (type === "quiz" && assessmentKeys.includes(id)) progress.scores[id] = Math.max(score, progress.scores[id] ?? 0);
  session.finished = true;
  saveProgress();
  render("#main");
  root.scrollIntoView({ block: "start" });
}

function updateAnswer(event) {
  if (!event.target.matches("#exercise input[type=radio]") || !session || session.locked) return;
  session.selection = Number(event.target.value);
  if (session.type === "quiz") session.answers[session.index] = session.selection;
  event.target.form.querySelector('button[type="submit"]').disabled = false;
}

function submitExercise(event) {
  if (linuxLab.submit(event, saveProgress, render)) return;
  if (event.target.id !== "exercise") return;
  event.preventDefault();
  if (!session || session.selection === undefined || session.finished) return;

  session.answers[session.index] = session.selection;
  if (session.type === "lab" && !session.locked) {
    session.locked = true;
    render("#feedback");
    document.querySelector("#feedback").scrollIntoView({ block: "nearest" });
    return;
  }
  if (session.index + 1 === session.questions.length) {
    finishSession();
    return;
  }
  session.index++;
  session.selection = session.answers[session.index];
  session.locked = false;
  render("#question-prompt");
  document.querySelector("#question-prompt").scrollIntoView({ block: "nearest" });
}

function handleAction(event) {
  if (linuxLab.reset(event, render)) return;
  const button = event.target.closest("button");
  if (!button) return;
  const {module} = activeRoute();
  if (button.hasAttribute("data-complete") && module) {
    progress.lessons[module.code + "/" + button.dataset.complete] = true;
    saveProgress();
    render(".reading .actions a");
  } else if (button.hasAttribute("data-back") && session?.index > 0) {
    session.index--;
    session.selection = session.answers[session.index];
    render("#question-prompt");
  } else if (button.hasAttribute("data-retry")) {
    session = null;
    render("#question-prompt");
    root.scrollIntoView({ block: "start" });
  }
}

document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  root.focus();
});
document.querySelectorAll("[data-icon]").forEach(element => { element.innerHTML = icon(element.dataset.icon); });
root.addEventListener("change", updateAnswer);
root.addEventListener("submit", submitExercise);
root.addEventListener("click", handleAction);
root.addEventListener("keydown", linuxLab.historyKeys);
window.addEventListener("hashchange", routeChanged);
window.addEventListener("resize", linuxLab.revealCurrentLevel);
window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) {
    progress = readProgress();
    if (session && !session.finished) updateHeader();
    else render();
  }
});
render();
