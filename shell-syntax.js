"use strict";

const shellSyntax = (() => {
  const separators = new Set([";", "&&", "||"]);
  const redirects = new Set(["<", ">", ">>", "2>", "2>>", "2>&1"]);
  const quoteState = { "'": "single", '"': "double" };

  function tokenize(line) {
    const tokens = [];
    let parts = [];
    let mode = "plain";

    function add(text, type = mode) {
      const last = parts.at(-1);
      if (last?.mode === type) last.text += text;
      else parts.push({ mode: type, text });
    }

    function endWord() {
      if (parts.length) tokens.push({ parts });
      parts = [];
    }

    for (let index = 0; index < line.length; index++) {
      const char = line[index];
      const next = line[index + 1];
      if (mode !== "plain" && quoteState[char] === mode) {
        mode = "plain";
        continue;
      }
      if (mode === "single") {
        add(char);
        continue;
      }
      if (char === "\\") {
        if (!next) throw new Error("Escape incompleto al final de la línea.");
        if (mode === "plain" || /[\\"$]/.test(next)) {
          add(next, "literal");
          index++;
        } else add(char);
        continue;
      }
      if (char.charCodeAt(0) === 96 || (char === "$" && next === "(")) {
        throw new Error("Sustitución de comandos fuera del shell de práctica.");
      }
      if (mode === "double") {
        add(char);
        continue;
      }
      if (quoteState[char]) {
        mode = quoteState[char];
        parts.push({ mode, text: "" });
        continue;
      }
      if (char === "#" && !parts.length) break;
      if (/\s/.test(char)) {
        endWord();
        continue;
      }
      if ("|&;><".includes(char)) {
        const descriptor = char === ">" && parts.length === 1 && parts[0].mode === "plain" && parts[0].text === "2";
        if (descriptor) parts = [];
        else endWord();
        let operator = char;
        if (char === next && "|&>".includes(char)) {
          operator += next;
          index++;
        }
        if (descriptor) {
          operator = "2" + operator;
          if (operator === "2>" && line.slice(index + 1, index + 3) === "&1") {
            operator = "2>&1";
            index += 2;
          }
        }
        if (operator !== "|" && !separators.has(operator) && !redirects.has(operator)) {
          throw new Error("Operador fuera del shell de práctica: " + operator);
        }
        tokens.push({ operator });
      } else add(char);
    }

    if (mode !== "plain") throw new Error("Comillas sin cerrar.");
    endWord();
    return tokens;
  }

  function parse(line) {
    const tokens = tokenize(line);
    const groups = [];
    let guard = ";";
    let stages = [];
    let words = [];
    let targets = [];

    function endStage() {
      if (!words.length && !targets.length) throw new Error("Falta un comando en la línea.");
      stages.push({ words, targets });
      words = [];
      targets = [];
    }

    function endGroup() {
      endStage();
      groups.push({ guard, stages });
      stages = [];
    }

    for (let index = 0; index < tokens.length; index++) {
      const token = tokens[index];
      const { operator } = token;
      if (!operator) words.push(token.parts);
      else if (redirects.has(operator)) {
        if (operator === "2>&1") targets.push({ operator });
        else {
          const target = tokens[++index];
          if (!target?.parts) throw new Error("Falta el archivo de redirección después de " + operator + ".");
          targets.push({ operator, parts: target.parts });
        }
      } else if (operator === "|") {
        endStage();
      } else {
        endGroup();
        guard = operator;
      }
    }

    if (words.length || targets.length) endGroup();
    else if (stages.length || guard !== ";") throw new Error("Falta un comando al final de la línea.");
    return groups;
  }

  function expand(parts, variables, glob) {
    const characters = [];
    for (const [index, part] of parts.entries()) {
      let text = part.text;
      if (part.mode === "plain" || part.mode === "double") {
        text = text.replace(/\$(\?|\{[A-Za-z_][A-Za-z_0-9]*\}|[A-Za-z_][A-Za-z_0-9]*)/g, (_, name) => {
          const key = name.replace(/[{}]/g, "");
          return Object.hasOwn(variables, key) ? variables[key] : "";
        });
        if (!index && part.mode === "plain") text = text.replace(/^~(?=\/|$)/, variables.HOME);
      }
      for (const char of text) characters.push({ char, wildcard: part.mode === "plain" && (char === "*" || char === "?") });
    }
    const value = characters.map(piece => piece.char).join("");
    if (!value && parts.every(part => part.mode === "plain")) return [];
    if (!characters.some(piece => piece.wildcard)) return [value];
    const expanded = glob(characters);
    return expanded.length ? expanded : [value];
  }

  function wildcardMatcher(pieces) {
    const body = pieces.map(({ char, wildcard }) => {
      if (wildcard) return char === "*" ? ".*" : ".";
      return char.replace(/[.*+?^\${}()|[\]\\]/g, "\\$&");
    }).join("");
    return new RegExp("^" + body + "$", "u");
  }

  return { parse, expand, wildcardMatcher };
})();
