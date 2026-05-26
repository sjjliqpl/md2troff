import { lexer, type Token, type Tokens } from "marked";
import type { ConvertOptions } from "./types.js";

/** Escape characters that have special meaning in troff at the start of a line */
function escapeLine(text: string): string {
  // A line starting with '.' or '\'' is a troff request — prefix with \& (zero-width non-printing)
  return text.replace(/^([.'])/gm, "\\&$1");
}

/** Convert a marked inline token array to a troff string */
function convertInlineTokens(tokens: Token[] | undefined): string {
  if (!tokens) return "";
  return tokens
    .map((tok) => {
      switch (tok.type) {
        case "strong":
          return `\\fB${convertInlineTokens((tok as Tokens.Strong).tokens)}\\fR`;
        case "em":
          return `\\fI${convertInlineTokens((tok as Tokens.Em).tokens)}\\fR`;
        case "codespan":
          return `\\f(CW${(tok as Tokens.Codespan).text}\\fR`;
        case "link":
          return convertInlineTokens((tok as Tokens.Link).tokens);
        case "text":
          return escapeLine((tok as Tokens.Text).text);
        case "html":
          return ""; // drop raw HTML
        default:
          return "raw" in tok ? escapeLine((tok as { raw: string }).raw) : "";
      }
    })
    .join("");
}

/** Convert a list of marked tokens to troff man format */
function convertTokens(tokens: Token[]): string {
  const lines: string[] = [];
  for (const tok of tokens) {
    switch (tok.type) {
      case "heading": {
        const heading = tok as Tokens.Heading;
        if (heading.depth === 1) {
          lines.push(`.SH NAME`);
          lines.push(convertInlineTokens(heading.tokens));
        } else if (heading.depth === 2) {
          lines.push(`.SH ${convertInlineTokens(heading.tokens).toUpperCase()}`);
        } else {
          lines.push(`.SS ${convertInlineTokens(heading.tokens)}`);
        }
        break;
      }
      case "paragraph": {
        const para = tok as Tokens.Paragraph;
        lines.push(".PP");
        lines.push(convertInlineTokens(para.tokens));
        break;
      }
      case "code": {
        const code = tok as Tokens.Code;
        lines.push(".nf");
        // Escape troff special chars inside code blocks
        const codeText = code.text
          .replace(/\\/g, "\\\\")
          .replace(/^([.'])/gm, "\\&$1");
        lines.push(codeText);
        lines.push(".fi");
        break;
      }
      case "list": {
        const list = tok as Tokens.List;
        list.items.forEach((item, idx) => {
          const bullet = list.ordered ? `${(list.start as number) + idx}.` : "\\[bu]";
          lines.push(`.IP ${bullet} 4`);
          // Each list item may contain sub-tokens
          if (item.tokens && item.tokens.length > 0) {
            item.tokens.forEach((subTok) => {
              if (subTok.type === "text") {
                lines.push(convertInlineTokens((subTok as Tokens.Text).tokens ?? []));
              } else if (subTok.type === "paragraph") {
                lines.push(convertInlineTokens((subTok as Tokens.Paragraph).tokens));
              }
            });
          } else {
            lines.push(escapeLine(item.text));
          }
        });
        break;
      }
      case "blockquote": {
        const bq = tok as Tokens.Blockquote;
        lines.push(".RS 4");
        lines.push(convertTokens(bq.tokens));
        lines.push(".RE");
        break;
      }
      case "space":
      case "hr":
        // Ignore whitespace-only blocks and horizontal rules
        break;
      default:
        // Fallback: emit raw text if available
        if ("text" in tok && typeof (tok as { text: string }).text === "string") {
          lines.push(escapeLine((tok as { text: string }).text));
        }
        break;
    }
  }

  return lines.join("\n");
}

/**
 * Convert a Markdown string to troff man format.
 */
export function convert(markdown: string, opts: ConvertOptions = {}): string {
  const section = opts.section ?? "1";
  const date = opts.date ?? new Date().toISOString().split("T")[0];
  const source = opts.source ?? "";
  const manual = opts.manual ?? "User Commands";

  const tokens = lexer(markdown);

  // Determine command name from first H1
  let commandName = "COMMAND";
  for (const tok of tokens) {
    if (tok.type === "heading" && (tok as Tokens.Heading).depth === 1) {
      commandName = (tok as Tokens.Heading).text.trim().toUpperCase();
      break;
    }
  }

  const header = `.TH ${commandName} ${section} "${date}" "${source}" "${manual}"`;
  const body = convertTokens(tokens);

  return `${header}\n${body}\n`;
}
