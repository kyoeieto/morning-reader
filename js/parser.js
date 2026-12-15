/* =========================================================
   js/parser.js — 軽量Markdownパーサー（外部依存なし・オフライン対応）
   ========================================================= */
(function (global) {
  const MR = (global.MorningReader = global.MorningReader || {});

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatInline(text) {
    let out = escapeHtml(text);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return out;
  }

  function parseMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let inUl = false;
    let inOl = false;
    let quoteBuffer = [];

    const flushList = () => {
      if (inUl) { html.push("</ul>"); inUl = false; }
      if (inOl) { html.push("</ol>"); inOl = false; }
    };

    const flushQuote = () => {
      if (quoteBuffer.length > 0) {
        html.push(`<blockquote>${quoteBuffer.map(formatInline).join("<br>")}</blockquote>`);
        quoteBuffer = [];
      }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();

      if (!line) {
        flushList();
        flushQuote();
        continue;
      }

      if (line.startsWith(">")) {
        flushList();
        quoteBuffer.push(line.replace(/^>\s?/, ""));
        continue;
      } else {
        flushQuote();
      }

      if (/^---+$/.test(line) || /^\*\*\*+$/.test(line)) {
        flushList();
        html.push("<hr />");
        continue;
      }

      const heading = line.match(/^(#{1,3})\s+(.*)$/);
      if (heading) {
        flushList();
        const level = heading[1].length;
        html.push(`<h${level}>${formatInline(heading[2])}</h${level}>`);
        continue;
      }

      const ulMatch = line.match(/^[-*]\s+(.*)$/);
      if (ulMatch) {
        if (inOl) { html.push("</ol>"); inOl = false; }
        if (!inUl) { html.push("<ul>"); inUl = true; }
        html.push(`<li>${formatInline(ulMatch[1])}</li>`);
        continue;
      }

      const olMatch = line.match(/^\d+\.\s+(.*)$/);
      if (olMatch) {
        if (inUl) { html.push("</ul>"); inUl = false; }
        if (!inOl) { html.push("<ol>"); inOl = true; }
        html.push(`<li>${formatInline(olMatch[1])}</li>`);
        continue;
      }

      flushList();
      html.push(`<p>${formatInline(line)}</p>`);
    }

    flushList();
    flushQuote();
    return html.join("\n");
  }

  MR.Parser = {
    escapeHtml,
    formatInline,
    parseMarkdown
  };
})(window);
