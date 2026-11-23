/**
 * Reads what was typed into a number field: a number or simple arithmetic such as
 * "457 + 24", "300 / 2" or "-(8 * 2)". A trailing unit (% or °) is ignored. Null when
 * it isn't something we can work out.
 */
export function evaluate(input: string): number | null {
  const source = input
    .replace(/[%°\s]/g, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/");
  if (!source) return null;
  let pos = 0;

  const peek = () => source[pos];

  function expression(): number {
    let value = term();
    while (peek() === "+" || peek() === "-") {
      const op = source[pos++];
      value = op === "+" ? value + term() : value - term();
    }
    return value;
  }

  function term(): number {
    let value = factor();
    while (peek() === "*" || peek() === "/") {
      const op = source[pos++];
      value = op === "*" ? value * factor() : value / factor();
    }
    return value;
  }

  function factor(): number {
    if (peek() === "-") {
      pos++;
      return -factor();
    }
    if (peek() === "+") {
      pos++;
      return factor();
    }
    if (peek() === "(") {
      pos++;
      const value = expression();
      if (source[pos++] !== ")") throw new SyntaxError("Unclosed bracket");
      return value;
    }
    const match = /^\d*\.?\d+/.exec(source.slice(pos));
    if (!match) throw new SyntaxError("Expected a number");
    pos += match[0].length;
    return Number(match[0]);
  }

  try {
    const value = expression();
    return pos === source.length && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}
