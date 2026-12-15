/* =========================================================
   js/parser.js — Markdownパーサー（外部依存なし・オフライン対応）
   対応：見出し(h1-h4) / 表(table) / コードブロック / 引用 / リスト /
         太字 / 斜体 / 打ち消し線 / インラインコード / リンク / 水平線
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
    // インラインコードを先に保護
    const codeSlots = [];
    out = out.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeSlots.length;
      codeSlots.push(`<code>${code}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    // 安全なリンク [text](https://...)
    out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => {
      return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });

    // 太字・斜体・打ち消し線
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/~~([^~]+)~~/g, "<del>$1</del>");
    out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");

    // インラインコードを戻す
    out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSlots[Number(idx)]);
    return out;
  }

  function isTableRow(line) {
    return /^\|.*\|$/.test(line) || (line.includes("|") && line.split("|").length >= 3);
  }

  function isTableSeparator(line) {
    const trimmed = line.replace(/^\||\|$/g, "").trim();
    if (!trimmed) return false;
    return trimmed.split("|").every((cell) => /^:?-{2,}:?$/.test(cell.trim()));
  }

  function splitTableCells(line) {
    return line
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((cell) => cell.trim());
  }

  function parseTableAlignments(sepLine) {
    return splitTableCells(sepLine).map((cell) => {
      const left = cell.startsWith(":");
      const right = cell.endsWith(":");
      if (left && right) return "center";
      if (right) return "right";
      return "left";
    });
  }

  function parseMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let inUl = false;
    let inOl = false;
    let inCode = false;
    let codeBuffer = [];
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

    const flushCode = () => {
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
        codeBuffer = [];
        inCode = false;
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      const line = rawLine.trim();

      // コードブロック（```）
      if (line.startsWith("```")) {
        flushList();
        flushQuote();
        if (inCode) {
          flushCode();
        } else {
          inCode = true;
          codeBuffer = [];
        }
        continue;
      }

      if (inCode) {
        codeBuffer.push(rawLine);
        continue;
      }

      if (!line) {
        flushList();
        flushQuote();
        continue;
      }

      // Markdown テーブル判定（現在行がヘッダー、次行が区切り行 |---|---|）
      if (isTableRow(line) && i + 1 < lines.length && isTableSeparator(lines[i + 1].trim())) {
        flushList();
        flushQuote();

        const headers = splitTableCells(line);
        const aligns = parseTableAlignments(lines[i + 1].trim());
        i += 2;

        const bodyRows = [];
        while (i < lines.length) {
          const rowLine = lines[i].trim();
          if (!rowLine || !isTableRow(rowLine)) {
            i--;
            break;
          }
          bodyRows.push(splitTableCells(rowLine));
          i++;
        }

        let tableHtml = '<div class="md-table-wrap"><table class="md-table"><thead><tr>';
        headers.forEach((h, colIdx) => {
          const align = aligns[colIdx] || "left";
          tableHtml += `<th style="text-align:${align}">${formatInline(h)}</th>`;
        });
        tableHtml += "</tr></thead><tbody>";
        bodyRows.forEach((row) => {
          tableHtml += "<tr>";
          headers.forEach((_, colIdx) => {
            const align = aligns[colIdx] || "left";
            tableHtml += `<td style="text-align:${align}">${formatInline(row[colIdx] || "")}</td>`;
          });
          tableHtml += "</tr>";
        });
        tableHtml += "</tbody></table></div>";
        html.push(tableHtml);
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

      const heading = line.match(/^(#{1,4})\s+(.*)$/);
      if (heading) {
        flushList();
        const level = heading[1].length;
        html.push(`<h${level}>${formatInline(heading[2])}</h${level}>`);
        continue;
      }

      const ulMatch = line.match(/^[-*•]\s+(.*)$/);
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

    flushCode();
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
