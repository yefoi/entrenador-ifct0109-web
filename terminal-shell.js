"use strict";

const terminalShell = (() => {
  const guides = {
    help: "help [COMANDO]                     Lista comandos o ayuda breve",
    man: "man COMANDO                        Muestra el manual breve del comando",
    pwd: "pwd [-L|-P]                        Muestra el directorio",
    cd: "cd [DIRECTORIO|-]                  Cambia de directorio",
    ls: "ls [-alhFd] [RUTA…]                 Lista archivos y permisos",
    cat: "cat [-nb] [ARCHIVO…]                Lee archivos o la entrada de una tubería",
    grep: "grep [-EinvcwFlq] PATRÓN [ARCHIVO…]  Filtra líneas (-n añade el número)",
    head: "head [-n N] [ARCHIVO]               Lee las primeras líneas",
    tail: "tail [-n N] [ARCHIVO]               Lee las últimas líneas",
    wc: "wc [-lwc] [ARCHIVO…]                 Cuenta líneas, palabras y bytes",
    cut: "cut -d DELIMITADOR -f CAMPOS [ARCHIVO]  Extrae campos",
    sort: "sort [-nrfu] [ARCHIVO]              Ordena líneas",
    uniq: "uniq [-cdu] [ARCHIVO]               Agrupa líneas consecutivas",
    find: "find [RUTA] [-maxdepth N] [-type f|d] [-name PATRÓN]  Busca en el sistema de archivos",
    stat: "stat ARCHIVO…                       Muestra tamaño, modo y propietario",
    sha256sum: "sha256sum ARCHIVO…                  Comprueba las huellas de las copias del reto",
    mkdir: "mkdir [-p] DIRECTORIO…              Crea directorios de práctica",
    touch: "touch ARCHIVO…                    Crea archivos vacíos de práctica",
    cp: "cp [-n] ORIGEN DESTINO             Copia un archivo al espacio de práctica",
    mv: "mv [-n] ORIGEN DESTINO             Mueve un archivo de práctica",
    rm: "rm [-f] ARCHIVO…                   Elimina archivos de práctica",
    rmdir: "rmdir DIRECTORIO…                  Elimina carpetas de práctica vacías",
    echo: "echo [-n] [TEXTO…]                 Escribe texto",
    printf: "printf FORMATO [ARGUMENTOS…]       Escribe texto con %s, %d, %% y escapes",
    whoami: "whoami                             Muestra el usuario de la sesión",
    hostname: "hostname                           Muestra el equipo de la sesión",
    id: "id                                 Muestra UID y GID de la sesión",
    uname: "uname [-a]                         Muestra datos de Linux simulados",
    history: "history [N]                        Consulta el historial de la sesión",
    clear: "clear                              Limpia la pantalla",
    ssh: "ssh -p PUERTO USUARIO@EQUIPO        Abre el anfitrión simulado del reto 8",
    exit: "exit                               Cierra la sesión remota simulada",
    true: "true                               Devuelve el código 0",
    false: "false                              Devuelve el código 1"
  };

  const manualExamples = {
    grep: "grep -in denegado auth.log\ncat auth.log | grep -F 'DENEGADO'\ngrep -q PATRÓN ARCHIVO && echo encontrado",
    find: "find . -maxdepth 2 -type f -name '*.log'\nfind /tmp -type d",
    ls: "ls -lah\nls -l *.txt\nls -ld /tmp",
    printf: "printf '%s\\n' uno dos > /tmp/lista.txt\nprintf 'total: %d\\n' 2",
    cut: "grep DENEGADO auth.log | cut -d ' ' -f 3",
    ssh: "ssh -p 2244 guardia@nodo.example\nexit"
  };

  const encoder = new TextEncoder();
  const changedContext = new Set(["cd", "ssh", "exit", "clear"]);
  const dirInfo = { directory: true, mode: "drwxr-xr-x" };

  class CommandError extends Error {
    constructor(message, code = 1) {
      super(message);
      this.code = code;
    }
  }

  function fail(message, code) {
    throw new CommandError(message, code);
  }

  function success(stdout = "", code = 0) {
    return { stdout, stderr: "", code };
  }

  function outputLines(lines) {
    return lines.length ? lines.join("\n") + "\n" : "";
  }

  function rows(text) {
    return text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  }

  function withoutNewline(text) {
    return text.endsWith("\n") ? text.slice(0, -1) : text;
  }

  function options(args, command, flags = "", valued = "") {
    const switches = new Set();
    const values = {};
    const positional = [];
    let positionalOnly = false;
    for (let index = 0; index < args.length; index++) {
      const arg = args[index];
      if (!positionalOnly && arg === "--") {
        positionalOnly = true;
      } else if (!positionalOnly && arg.startsWith("-") && arg !== "-") {
        const bundle = arg.slice(1);
        for (let position = 0; position < bundle.length; position++) {
          const flag = bundle[position];
          if (flags.includes(flag)) switches.add(flag);
          else if (valued.includes(flag)) {
            const value = bundle.slice(position + 1) || args[++index];
            if (value === undefined) fail(command + ": falta un argumento para -" + flag, 2);
            values[flag] = value;
            break;
          } else fail(command + ": opción no disponible " + arg + ". Consulta man " + command + ".", 2);
        }
      } else positional.push(arg);
    }
    return { switches, values, positional };
  }

  function leaf(path) {
    return path.slice(path.lastIndexOf("/") + 1);
  }

  function parent(path) {
    return path.slice(0, path.lastIndexOf("/")) || "/";
  }

  function join(path, file) {
    return path === "/" ? "/" + file : path + "/" + file;
  }

  function fullPath(path, from) {
    const parts = [];
    for (const name of (path.startsWith("/") ? path : join(from, path)).split("/")) {
      if (name === "..") parts.pop();
      else if (name && name !== ".") parts.push(name);
    }
    return "/" + parts.join("/");
  }

  function regex(pattern, extended, ignoreCase, word, literal) {
    let effective = pattern;
    if (literal) effective = pattern.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
    else if (!extended) {
      effective = pattern.replace(/\[[^\]]*\]|\\[()+?{}|]|\\.|[()+?{}|]/g, piece => {
        if (piece.startsWith("[")) return piece;
        if (piece.startsWith("\\")) return /^[\\][()+?{}|]$/.test(piece) ? piece.slice(1) : piece;
        return "\\" + piece;
      });
    }
    const operations = effective.replace(/\[(?:\\.|[^\]\\])*\]|\\./g, "_");
    const repetitions = (operations.match(/[+*?]|\{\d/g) ?? []).length;
    const alternatives = (operations.match(/\|/g) ?? []).length;
    if (effective.length > 180 || /\(\?|\)(?:[?*+]|\{)/.test(operations) ||
        /\\[1-9]/.test(effective.replace(/\\\\/g, "")) || repetitions > 2 || alternatives > 6) {
      fail("grep: expresión regular demasiado compleja para este entorno. Prueba -F para texto literal.", 2);
    }
    try {
      const expression = new RegExp(word ? "\\b(?:" + effective + ")\\b" : effective, ignoreCase ? "i" : "");
      return { expression, maxLine: repetitions > 1 ? 256 : repetitions ? 4096 : Infinity };
    } catch {
      fail("grep: expresión regular no válida.", 2);
    }
  }

  function create(state, adapter) {
    const scratch = { local: new Map(), remote: new Map() };
    const work = () => state.remote ? scratch.remote : scratch.local;
    const session = () => adapter.session();
    let exitCode = 0;

    function resolve(path) {
      return fullPath(path, state.cwd);
    }

    function catalogue() {
      const entries = new Map([["/", dirInfo], ["/tmp", dirInfo], ["/dev", dirInfo], ["/dev/null", {
        text: "", mode: "crw-rw-rw-", protected: true
      }]]);
      function add(path, item) {
        entries.set(path, item);
        for (let folder = parent(path); !entries.has(folder); folder = parent(folder)) entries.set(folder, dirInfo);
      }
      const home = session().home;
      add(home, dirInfo);
      add(join(home, ".bashrc"), { text: "# Preferencias de la terminal de práctica\n", mode: "-rw-r--r--", protected: true });
      for (const [path, item] of Object.entries(adapter.files())) add(path, { ...item, protected: true, evidence: true });
      for (const [path, item] of work()) add(path, item);
      return entries;
    }

    function children(entries, path) {
      return [...entries.keys()].filter(item => item !== path && parent(item) === path).sort();
    }

    function glob(pieces) {
      const absolute = pieces[0]?.char === "/";
      const segments = [[]];
      for (const part of pieces) {
        if (part.char === "/") segments.push([]);
        else segments.at(-1).push(part);
      }
      const entries = catalogue();
      const trailing = pieces.at(-1)?.char === "/";
      let candidates = [{ absolute: absolute ? "/" : state.cwd, text: absolute ? "/" : "" }];

      for (const segment of segments.filter(part => part.length)) {
        const literal = segment.map(({ char }) => char).join("");
        const matches = segment.some(part => part.wildcard) ? shellSyntax.wildcardMatcher(segment) : null;
        candidates = candidates.flatMap(candidate => {
          const direct = matches ? children(entries, candidate.absolute).map(leaf).filter(name =>
            matches.test(name) && (literal.startsWith(".") || !name.startsWith("."))
          ) : [literal];
          return direct.map(name => ({
            absolute: fullPath(name, candidate.absolute),
            text: candidate.text ? join(candidate.text, name) : name
          })).filter(item => entries.has(item.absolute));
        });
      }
      return candidates.filter(item => !trailing || entries.get(item.absolute).directory)
        .map(item => item.text + (trailing && !item.text.endsWith("/") ? "/" : ""));
    }

    function lookup(argument, command) {
      const path = resolve(argument);
      const entry = catalogue().get(path);
      if (!entry) fail(command + ": " + argument + ": No such file or directory. Comprueba la ruta con pwd y ls.", command === "ls" ? 2 : 1);
      return { path, entry };
    }

    function read(argument, command) {
      const { path, entry } = lookup(argument, command);
      if (entry.directory) fail(command + ": " + argument + ": Is a directory");
      if (entry.evidence) adapter.observe(path);
      return entry;
    }

    function sources(args, stdin, command) {
      return (args.length ? args : ["-"]).map(name => ({
        name,
        text: name === "-" ? stdin : read(name, command).text
      }));
    }

    function writable(path, command) {
      if (path === "/dev/null") return;
      const home = session().home;
      const entries = catalogue();
      if (!(path.startsWith("/tmp/") || path.startsWith(home + "/")) || entries.get(path)?.protected) {
        fail(command + ": " + path + ": recurso protegido de solo lectura.");
      }
      if (!entries.get(parent(path))?.directory) fail(command + ": " + path + ": No such file or directory.");
      if (!work().has(path) && work().size >= 80) fail(command + ": alcanzaste el límite de archivos de práctica.");
    }

    function put(path, text, append, command) {
      if (path === "/dev/null") return;
      writable(path, command);
      const previous = work().get(path);
      if (catalogue().get(path)?.directory) fail(command + ": " + path + ": Is a directory");
      const value = append ? (previous?.text ?? "") + text : text;
      if (encoder.encode(value).length > 16384) fail(command + ": el archivo supera el límite de 16 KiB.");
      work().set(path, { mode: previous?.mode ?? "-rw-r--r--", text: value });
    }

    function ls(args) {
      const { switches, positional } = options(args, "ls", "alhFd");
      const entries = catalogue();
      const errors = [];
      const output = [];
      const printer = (path, label) => {
        const item = entries.get(path);
        const size = item.directory ? 4096 : encoder.encode(item.text).length;
        const bytes = switches.has("h") && size >= 1024 ? (size / 1024).toFixed(1).replace(/\.0$/, "") + "K" : String(size);
        const shown = label + (switches.has("F") && item.directory && !label.endsWith("/") ? "/" : "");
        if (!switches.has("l")) return shown;
        const owner = path.startsWith(session().home + "/") ? session().user : "root";
        return item.mode + " " + (item.directory ? "2" : "1") + " " + owner + " " + owner + " " +
          bytes.padStart(5) + " nov 28 09:00 " + shown;
      };
      const targets = positional.length ? positional : ["."];
      for (const item of targets) {
        const path = resolve(item);
        const stat = entries.get(path);
        if (!stat) {
          errors.push("ls: cannot access '" + item + "': No such file or directory");
          continue;
        }
        if (!stat.directory || switches.has("d")) {
          output.push(printer(path, item));
          continue;
        }
        if (targets.length > 1) output.push(item + ":");
        if (switches.has("a")) output.push(printer(path, "."), printer(parent(path), ".."));
        for (const child of children(entries, path)) {
          const name = leaf(child);
          if (switches.has("a") || !name.startsWith(".")) output.push(printer(child, name));
        }
      }
      return { stdout: outputLines(output), stderr: outputLines(errors), code: errors.length ? 2 : 0 };
    }

    function grep(args, stdin) {
      const { switches, values, positional } = options(args, "grep", "EinvcwFlq", "e");
      const pattern = values.e ?? positional.shift();
      if (pattern === undefined) fail("Uso: " + guides.grep, 2);
      const { expression, maxLine } = regex(pattern, switches.has("E"), switches.has("i"), switches.has("w"), switches.has("F"));
      const inputs = sources(positional, stdin, "grep");
      const output = [];
      let found = false;
      for (const { name, text } of inputs) {
        const matching = rows(text).map((row, index) => ({ line: withoutNewline(row), index: index + 1 }))
          .filter(({ line }) => {
            if (line.length > maxLine) fail("grep: línea larga para ese patrón. Prueba -F o simplifica la expresión.", 2);
            return expression.test(line) !== switches.has("v");
          });
        found ||= matching.length > 0;
        if (switches.has("q")) continue;
        const prefix = inputs.length > 1 ? name + ":" : "";
        if (switches.has("l")) {
          if (matching.length) output.push(name === "-" ? "(standard input)" : name);
        } else if (switches.has("c")) output.push(prefix + matching.length);
        else output.push(...matching.map(({ line, index }) => prefix + (switches.has("n") ? index + ":" : "") + line));
      }
      return success(outputLines(output), found ? 0 : 1);
    }

    function edge(args, stdin, command) {
      const argv = args[0]?.match(/^-(\d+)$/) ? ["-n", args[0].slice(1), ...args.slice(1)] : args;
      const { values, positional } = options(argv, command, "", "n");
      const amount = Number(values.n ?? 10);
      if (!Number.isInteger(amount) || amount < 0) fail(command + ": número de líneas no válido.", 1);
      return sources(positional, stdin, command).map(({ name, text }, index, all) => {
        const lines = rows(text);
        const selected = command === "head" ? lines.slice(0, amount) : lines.slice(Math.max(0, lines.length - amount));
        return (all.length > 1 ? (index ? "\n" : "") + "==> " + name + " <==\n" : "") + selected.join("");
      }).join("");
    }

    function wc(args, stdin) {
      const { switches, positional } = options(args, "wc", "lwc");
      const active = ["l", "w", "c"].filter(flag => !switches.size || switches.has(flag));
      const results = sources(positional, stdin, "wc").map(({ name, text }) => {
        const metrics = {
          l: (text.match(/\n/g) ?? []).length,
          w: (text.match(/\S+/g) ?? []).length,
          c: encoder.encode(text).length
        };
        return { name, metrics };
      });
      if (results.length > 1) {
        const metrics = Object.fromEntries(active.map(flag => [flag, results.reduce((sum, row) => sum + row.metrics[flag], 0)]));
        results.push({ name: "total", metrics });
      }
      return outputLines(results.map(({ name, metrics }) => active.map(flag => metrics[flag]).join(" ") + (name === "-" ? "" : " " + name)));
    }

    function cut(args, stdin) {
      const { values, positional } = options(args, "cut", "", "df");
      const delimiter = values.d ?? "\t";
      if ([...delimiter].length !== 1 || !/^(\d+(?:-\d+)?)(,\d+(?:-\d+)?)*$/.test(values.f ?? "")) {
        fail("Uso: cut -d DELIMITADOR -f 1,3-4 [ARCHIVO]", 2);
      }
      const ranges = values.f.split(",").map(part => part.split("-").map(Number));
      if (ranges.some(([from, to = from]) => from < 1 || from > to)) fail("cut: campos no válidos.", 2);
      return outputLines(sources(positional, stdin, "cut").flatMap(({ text }) => rows(text).map(row => {
        const line = withoutNewline(row);
        if (!line.includes(delimiter)) return line;
        return line.split(delimiter).filter((_, index) => ranges.some(([from, to = from]) => index + 1 >= from && index + 1 <= to)).join(delimiter);
      })));
    }

    function sort(args, stdin) {
      const { switches, positional } = options(args, "sort", "nrfu");
      const canonical = line => switches.has("f") ? line.toLowerCase() : line;
      const numeric = line => Number.parseFloat(line) || 0;
      const lines = sources(positional, stdin, "sort").flatMap(({ text }) => rows(text).map(withoutNewline));
      lines.sort((a, b) => {
        const left = canonical(a);
        const right = canonical(b);
        const rank = (switches.has("n") ? numeric(a) - numeric(b) : 0) || (left > right ? 1 : left < right ? -1 : 0);
        return switches.has("r") ? -rank : rank;
      });
      return outputLines(switches.has("u") ? lines.filter((line, index) => !index || canonical(line) !== canonical(lines[index - 1])) : lines);
    }

    function uniq(args, stdin) {
      const { switches, positional } = options(args, "uniq", "cdu");
      if (positional.length > 1) fail("Uso: " + guides.uniq, 2);
      const groups = [];
      for (const line of rows(sources(positional, stdin, "uniq")[0].text).map(withoutNewline)) {
        const previous = groups.at(-1);
        if (previous?.line === line) previous.count++;
        else groups.push({ line, count: 1 });
      }
      return outputLines(groups.filter(({ count }) => (!switches.has("d") || count > 1) && (!switches.has("u") || count === 1))
        .map(({ count, line }) => switches.has("c") ? String(count).padStart(7) + " " + line : line));
    }

    function find(args) {
      const start = args[0] && !args[0].startsWith("-") ? args.shift() : ".";
      let maxDepth = Infinity;
      let type = "";
      let match = null;
      for (let index = 0; index < args.length; index += 2) {
        const flag = args[index];
        const value = args[index + 1];
        if (flag === "-maxdepth" && /^\d+$/.test(value ?? "")) maxDepth = Number(value);
        else if (flag === "-type" && ["d", "f"].includes(value)) type = value;
        else if (flag === "-name" && value !== undefined) match = shellSyntax.wildcardMatcher([...value].map(char => ({ char, wildcard: "*?".includes(char) })));
        else fail("Uso: " + guides.find, 2);
      }
      const { path } = lookup(start, "find");
      const entries = catalogue();
      const prefix = path === "/" ? "/" : path + "/";
      const output = [];
      for (const [file, item] of [...entries].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
        if (file !== path && !file.startsWith(prefix)) continue;
        const suffix = file === path ? "" : file.slice(prefix.length);
        const depth = suffix ? suffix.split("/").length : 0;
        if (depth > maxDepth || (type && type !== (item.directory ? "d" : "f")) || (match && !match.test(leaf(file)))) continue;
        output.push(suffix ? join(start.replace(/\/+$/, "") || "/", suffix) : start);
      }
      return outputLines(output);
    }

    function makeDirectory(args) {
      const { switches, positional } = options(args, "mkdir", "p");
      if (!positional.length) fail("Uso: " + guides.mkdir, 2);
      for (const name of positional) {
        const path = resolve(name);
        if (switches.has("p")) {
          const entries = catalogue();
          if (entries.get(path)?.directory) continue;
          const missing = [];
          for (let current = path; !entries.has(current); current = parent(current)) missing.push(current);
          for (const folder of missing.reverse()) {
            writable(folder, "mkdir");
            work().set(folder, dirInfo);
          }
        } else {
          if (catalogue().has(path)) fail("mkdir: " + name + ": File exists");
          writable(path, "mkdir");
          work().set(path, dirInfo);
        }
        if (!catalogue().get(path)?.directory) fail("mkdir: " + name + ": File exists");
      }
    }

    function copyOrMove(args, command) {
      const { switches, positional } = options(args, command, "n");
      if (positional.length !== 2) fail("Uso: " + guides[command], 2);
      const [start, destination] = positional;
      const source = resolve(start);
      const entry = read(start, command);
      const target = catalogue().get(resolve(destination))?.directory ? join(resolve(destination), leaf(source)) : resolve(destination);
      if (target === source) fail(command + ": ambos nombres se refieren al mismo archivo.");
      if (switches.has("n") && catalogue().has(target)) return;
      if (command === "mv") {
        writable(source, command);
        if (!work().has(source)) fail("mv: el archivo de origen está protegido.");
      }
      put(target, entry.text, false, command);
      if (command === "mv") work().delete(source);
    }

    function remove(args, directory) {
      const command = directory ? "rmdir" : "rm";
      const { switches, positional } = options(args, command, directory ? "" : "f");
      if (!positional.length && !switches.has("f")) fail("Uso: " + guides[command], 2);
      for (const name of positional) {
        const path = resolve(name);
        const entries = catalogue();
        const item = entries.get(path);
        if (!item && switches.has("f")) continue;
        if (!item) fail(command + ": " + name + ": No such file or directory");
        if (!work().has(path) || item.protected) fail(command + ": " + name + ": recurso protegido de solo lectura.");
        if (Boolean(item.directory) !== directory) fail(command + ": usa " + (directory ? "rm para archivos." : "rmdir para carpetas vacías."));
        if (directory && children(entries, path).length) fail(command + ": " + name + ": Directory not empty");
        work().delete(path);
      }
    }

    function format(args) {
      if (!args.length) fail("Uso: " + guides.printf, 2);
      const template = args.shift().replace(/\\([ntr\\])/g, (_, symbol) => ({ n: "\n", t: "\t", r: "\r", "\\": "\\" })[symbol]);
      let index = 0;
      let stdout = "";
      do {
        const before = index;
        stdout += template.replace(/%[sd%]/g, part => {
          if (part === "%%") return "%";
          const value = args[index++] ?? "";
          if (part === "%s") return value;
          if (!/^[+-]?\d*$/.test(value)) fail("printf: número no válido: " + value);
          return String(Number(value) || 0);
        });
        if (before === index) break;
      } while (index < args.length);
      return stdout;
    }

    function help(name) {
      if (name) {
        const doc = Object.hasOwn(guides, name) ? guides[name] : adapter.help().find(line => line.trim().split(/\s+/)[0] === name);
        if (!doc) fail("No hay una página de manual para " + name + ".");
        return doc + (Object.hasOwn(manualExamples, name) ? "\n\nEjemplos\n" + manualExamples[name] : "");
      }
      const core = Object.values(guides).join("\n");
      const tips = "\n\nEjemplo de encadenamiento: sort ARCHIVO | uniq -c" +
        "\nOperadores: |  &&  ||  ;  <  >  >>  2>  2>>  2>&1" +
        "\nArchivos de práctica: /tmp y archivos nuevos en tu directorio personal." +
        "\nEscribe man COMANDO o pulsa Tab para completar.";
      return core + tips + (adapter.help().length ? "\n\nComandos del escenario\n" + adapter.help().join("\n") : "");
    }

    function run(command, args, stdin, inPipeline) {
      const external = adapter.commands();
      const current = session();
      if (inPipeline && (changedContext.has(command) || Object.hasOwn(external, command))) {
        fail(command + ": en este entorno usa «;» o «&&» para encadenar comandos que cambian el estado.", 2);
      }
      if (args[0] === "--help") return success(help(command) + "\n");
      if (Object.hasOwn(external, command)) {
        const text = external[command](args, resolve);
        return success(text ? text + "\n" : "");
      }

      switch (command) {
        case "help": case "man": return success(help(args[0]) + "\n");
        case "pwd": {
          options(args, "pwd", "LP");
          return success(state.cwd + "\n");
        }
        case "cd": {
          if (args.length > 1) fail("cd: demasiados argumentos.");
          const previous = args[0] === "-";
          if (previous && !state.oldCwd) fail("cd: OLDPWD no está definido.");
          const target = previous ? state.oldCwd : resolve(args[0] ?? current.home);
          if (!catalogue().get(target)?.directory) fail("cd: " + (args[0] ?? current.home) + ": carpeta no encontrada. Usa pwd y ls para orientarte.");
          state.oldCwd = state.cwd;
          state.cwd = target;
          return success(previous ? state.cwd + "\n" : "");
        }
        case "ls": return ls(args);
        case "cat": {
          const { switches, positional } = options(args, "cat", "nb");
          const text = sources(positional, stdin, "cat").map(item => item.text).join("");
          if (!switches.size) return success(text);
          let count = 0;
          return success(rows(text).map(row => switches.has("b") && row === "\n" ? row : String(++count).padStart(6) + "\t" + row).join(""));
        }
        case "grep": return grep(args, stdin);
        case "head": case "tail": return success(edge(args, stdin, command));
        case "wc": return success(wc(args, stdin));
        case "cut": return success(cut(args, stdin));
        case "sort": return success(sort(args, stdin));
        case "uniq": return success(uniq(args, stdin));
        case "find": return success(find(args));
        case "stat": return success(outputLines(args.map(argument => {
          const { entry } = lookup(argument, "stat");
          return "  File: " + argument + "\n  Size: " + (entry.directory ? 4096 : encoder.encode(entry.text).length) +
            "\nAccess: " + entry.mode + "\nOwner: " + (resolve(argument).startsWith(current.home + "/") ? current.user : "root");
        })));
        case "sha256sum": {
          if (!args.length) fail("Uso: " + guides.sha256sum, 2);
          return success(outputLines(args.map(name => {
            const file = read(name, "sha256sum");
            if (!file.hash) fail("sha256sum: huella disponible para los archivos de copia del reto: " + name);
            return file.hash + "  " + name;
          })));
        }
        case "mkdir": makeDirectory(args); return success();
        case "touch":
          if (!args.length) fail("Uso: " + guides.touch, 2);
          for (const name of args) {
            const path = resolve(name);
            writable(path, "touch");
            if (!work().has(path)) put(path, "", false, "touch");
          }
          return success();
        case "cp": case "mv": copyOrMove(args, command); return success();
        case "rm": case "rmdir": remove(args, command === "rmdir"); return success();
        case "echo": {
          const noLine = args[0] === "-n";
          return success(args.slice(noLine ? 1 : 0).join(" ") + (noLine ? "" : "\n"));
        }
        case "printf": return success(format(args));
        case "whoami": return success(current.user + "\n");
        case "hostname": return success(current.host + "\n");
        case "id": return success("uid=1000(" + current.user + ") gid=1000(" + current.user + ") groups=1000(" + current.user + ")\n");
        case "uname": return success(args[0] === "-a" ? "Linux " + current.host + " 6.1.0-lab #1 SMP x86_64 GNU/Linux\n" : "Linux\n");
        case "history": {
          const entries = adapter.history();
          const count = args[0] === undefined ? entries.length : Number(args[0]);
          if (!Number.isInteger(count) || count < 0) fail("Uso: history [N]", 2);
          return success(outputLines(entries.slice(Math.max(0, entries.length - count)).map(({ id, line }) => String(id).padStart(5) + "  " + line)));
        }
        case "clear": return { ...success(), clear: true };
        case "ssh": case "exit": {
          const reply = command === "ssh" ? adapter.connect(args) : adapter.disconnect();
          return success(reply + "\n");
        }
        case "true": case ":": return success();
        case "false": return success("", 1);
        default: fail("bash: " + command + ": command not found. Escribe help para consultar los comandos disponibles.", 127);
      }
    }

    function variables() {
      const { user, host, home } = session();
      return { HOME: home, USER: user, LOGNAME: user, HOSTNAME: host, HOST: host, PWD: state.cwd, OLDPWD: state.oldCwd ?? "", SHELL: "/bin/bash", "?": String(exitCode) };
    }

    function stageOutput(stage, inherited, inPipeline) {
      const env = variables();
      const words = stage.words.flatMap(parts => shellSyntax.expand(parts, env, glob));
      const [command, ...args] = words;
      const redirects = { stdout: null, stderr: null };
      let input = inherited;

      try {
        for (const { operator, parts } of stage.targets) {
          if (operator === "2>&1") {
            redirects.stderr = redirects.stdout ?? "stdout";
          } else {
            const targets = shellSyntax.expand(parts, env, glob);
            if (targets.length !== 1 || !targets[0]) fail("bash: redirección ambigua.");
            const target = targets[0];
            if (operator === "<") input = read(target, "bash").text;
            else {
              const path = resolve(target);
              put(path, "", operator.endsWith(">>"), "bash");
              redirects[operator.startsWith("2") ? "stderr" : "stdout"] = path;
            }
          }
        }
      } catch (error) {
        return { stdout: "", stderr: error.message + "\n", code: error.code ?? 1 };
      }

      let result;
      try {
        result = command ? run(command, args, input, inPipeline) : success();
      } catch (error) {
        result = { stdout: "", stderr: error.message + "\n", code: error.code ?? 1 };
      }

      try {
        if (redirects.stdout) {
          put(redirects.stdout, result.stdout, true, "bash");
          result.stdout = "";
        }
        if (redirects.stderr) {
          if (redirects.stderr === "stdout") result.stdout += result.stderr;
          else put(redirects.stderr, result.stderr, true, "bash");
          result.stderr = "";
        }
      } catch (error) {
        return { stdout: "", stderr: error.message + "\n", code: error.code ?? 1 };
      }

      return result;
    }

    function execute(line) {
      let groups;
      try {
        groups = shellSyntax.parse(line);
      } catch (error) {
        exitCode = 2;
        return { stdout: "", stderr: "bash: " + error.message, exitCode, clear: false };
      }
      let stdout = "";
      let stderr = "";
      let clear = false;
      for (const { guard, stages } of groups) {
        if ((guard === "&&" && exitCode !== 0) || (guard === "||" && exitCode === 0)) continue;
        let result = success();
        for (const stage of stages) {
          result = stageOutput(stage, result.stdout, stages.length > 1);
          if (result.clear) {
            stdout = "";
            stderr = "";
            clear = true;
          }
          stderr += result.stderr;
        }
        stdout += result.stdout;
        exitCode = result.code;
      }
      return { stdout: withoutNewline(stdout), stderr: withoutNewline(stderr), exitCode, clear };
    }

    function candidates(prefix, command) {
      if (command && !prefix.includes("/")) {
        const names = [...Object.keys(guides), ...Object.keys(adapter.commands())];
        return [...new Set(names)].filter(name => name.startsWith(prefix)).sort();
      }
      const slash = prefix.lastIndexOf("/");
      const base = prefix.slice(0, slash + 1);
      const name = prefix.slice(slash + 1);
      const path = resolve(base.replace(/^~(?=\/|$)/, session().home) || ".");
      const entries = catalogue();
      if (!entries.get(path)?.directory) return [];
      return children(entries, path).map(leaf).filter(item => item.startsWith(name) && (name.startsWith(".") || !item.startsWith("."))).map(item =>
        base + item + (entries.get(join(path, item)).directory ? "/" : "")
      );
    }

    return { execute, candidates, get exitCode() { return exitCode; }, interrupt() { exitCode = 130; } };
  }

  return { create };
})();
