/* =========================================================
   js/highlights.js — ハイライトの適用・追加・解除ロジック
   ========================================================= */
(function (global) {
  const MR = (global.MorningReader = global.MorningReader || {});

  function applyToElement(container, highlights = []) {
    if (!container || !highlights || highlights.length === 0) return;

    const sorted = [...new Set(highlights)]
      .filter((h) => h && h.trim().length > 1)
      .sort((a, b) => b.length - a.length);

    for (const phrase of sorted) {
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let node;
      while ((node = walker.nextNode())) {
        if (
          node.parentElement &&
          node.parentElement.tagName !== "MARK" &&
          node.nodeValue.includes(phrase)
        ) {
          textNodes.push(node);
        }
      }

      for (const textNode of textNodes) {
        const val = textNode.nodeValue;
        const idx = val.indexOf(phrase);
        if (idx === -1) continue;

        const before = document.createTextNode(val.slice(0, idx));
        const mark = document.createElement("mark");
        mark.className = "hl";
        mark.dataset.phrase = phrase;
        mark.title = "クリックでハイライトを解除";
        mark.textContent = phrase;
        const after = document.createTextNode(val.slice(idx + phrase.length));

        const parent = textNode.parentNode;
        parent.insertBefore(before, textNode);
        parent.insertBefore(mark, textNode);
        parent.insertBefore(after, textNode);
        parent.removeChild(textNode);
      }
    }
  }

  function add(article, phrase) {
    if (!article || !phrase) return false;
    article.highlights = article.highlights || [];
    if (article.highlights.includes(phrase)) return false;
    article.highlights.push(phrase);
    return true;
  }

  function remove(article, phrase) {
    if (!article || !article.highlights) return false;
    const beforeLen = article.highlights.length;
    article.highlights = article.highlights.filter((h) => h !== phrase);
    return article.highlights.length !== beforeLen;
  }

  MR.Highlights = {
    applyToElement,
    add,
    remove
  };
})(window);
