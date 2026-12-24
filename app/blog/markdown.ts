const escapeMap: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"]/g, (char) => escapeMap[char]);
}

function inlineMarkdown(value: string) {
  let html = escapeHtml(value);
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return html;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function tableCells(line: string) {
  return line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(cell => cell.trim().replace(/\\\|/g, "|"));
}

export function markdownToHtml(markdown: string) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let paragraph: string[] = [];
  let list: { tag: "ul" | "ol"; items: string[] } | undefined;
  let inCode = false;
  let codeLines: string[] = [];
  let skippedH1 = false;
  let tableLabel = "Article table";

  const flushParagraph = () => {
    if (!paragraph.length) return;
    html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    paragraph = [];
  };

  const flushList = () => {
    if (!list) return;
    html.push(`<${list.tag}>${list.items.map((item) => `<li>${inlineMarkdown(item)}</li>`).join("")}</${list.tag}>`);
    list = undefined;
  };

  for (let index = 0; index < lines.length; index++) {
    const rawLine = lines[index];
    const line = rawLine.trimEnd();

    if (line.startsWith("```")) {
      if (inCode) {
        html.push(`<pre class="code-block"><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        flushParagraph();
        flushList();
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(rawLine);
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith("# ")) {
      tableLabel = line.slice(2).trim();
      if (!skippedH1) {
        skippedH1 = true;
        continue;
      }
      flushParagraph();
      flushList();
      const text = line.replace(/^#\s+/, "");
      html.push(`<h2 id="${slugify(text)}">${inlineMarkdown(text)}</h2>`);
      continue;
    }

    const heading = line.match(/^(#{2,4})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length;
      const text = heading[2];
      tableLabel = text;
      html.push(`<h${level} id="${slugify(text)}">${inlineMarkdown(text)}</h${level}>`);
      continue;
    }

    const separator = lines[index + 1]?.trim();
    if (line.includes("|") && separator?.includes("|")) {
      const headers = tableCells(line);
      const dividers = tableCells(separator);
      if (headers.length === dividers.length && dividers.every(cell => /^:?-{3,}:?$/.test(cell))) {
        flushParagraph();
        flushList();
        const columns = headers.map(cell => `<th scope="col">${inlineMarkdown(cell)}</th>`).join("");
        const rows: string[] = [];
        index++;
        while (lines[index + 1]?.includes("|")) {
          const cells = tableCells(lines[++index]);
          const row = headers.map((_, column) => {
            const cell = inlineMarkdown(cells[column] ?? "");
            return column === 0 ? `<th scope="row">${cell}</th>` : `<td>${cell}</td>`;
          });
          rows.push(`<tr>${row.join("")}</tr>`);
        }
        const label = inlineMarkdown(tableLabel).replace(/<[^>]+>/g, "");
        html.push(`<div class="table-wrap" role="region" aria-label="${label}" tabindex="0"><table class="data-table"><thead><tr>${columns}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`);
        continue;
      }
    }

    if (line.startsWith("> ")) {
      flushParagraph();
      flushList();
      html.push(`<blockquote>${inlineMarkdown(line.replace(/^>\s+/, ""))}</blockquote>`);
      continue;
    }

    const bullet = line.match(/^[-*]\s+(.+)$/);
    if (bullet) {
      flushParagraph();
      if (list?.tag !== "ul") flushList();
      list ??= { tag: "ul", items: [] };
      list.items.push(bullet[1]);
      continue;
    }

    const number = line.match(/^\d+\.\s+(.+)$/);
    if (number) {
      flushParagraph();
      if (list?.tag !== "ol") flushList();
      list ??= { tag: "ol", items: [] };
      list.items.push(number[1]);
      continue;
    }

    paragraph.push(line.trim());
  }

  flushParagraph();
  flushList();

  if (inCode) {
    html.push(`<pre class="code-block"><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  }

  return html.join("\n");
}
