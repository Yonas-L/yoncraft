#!/usr/bin/env node
/**
 * Zero-dependency Markdown -> editorial HTML -> A4 PDF exporter for yoncraft.
 *
 * Usage:
 *   node skills/yoncraft/scripts/export-pdf.mjs <input.md> [output.pdf] \
 *     [--project "Name"] [--title "Doc Title"] [--stage "Stage 04"] \
 *     [--status "locked"] [--date "2026-12-31"] [--mermaid-cdn] [--html-only]
 *
 * Diagrams:
 *   - Uses `mmdc` (@mermaid-js/mermaid-cli) for offline inline SVG when available.
 *   - Otherwise keeps Mermaid source clean and, if --mermaid-cdn is passed, renders
 *     it via Mermaid v11 in headless Chrome.
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_PATH = path.resolve(__dirname, "../templates/pdf-template.html");

function parseArgs(argv) {
  const positional = [];
  const flags = { mermaidCdn: false, htmlOnly: false };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--mermaid-cdn") flags.mermaidCdn = true;
    else if (a === "--html-only") flags.htmlOnly = true;
    else if (a.startsWith("--") && i + 1 < argv.length) {
      flags[a.slice(2)] = argv[++i];
    } else if (!a.startsWith("--")) {
      positional.push(a);
    } else {
      throw new Error(`Unknown or incomplete flag: ${a}`);
    }
  }
  return { positional, flags };
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hasCommand(cmd) {
  try {
    const resolver = process.platform === "win32" ? "where.exe" : "which";
    execFileSync(resolver, [cmd], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function findChrome() {
  const candidates = process.platform === "win32"
    ? [
        process.env.PROGRAMFILES &&
          path.join(process.env.PROGRAMFILES, "Google", "Chrome", "Application", "chrome.exe"),
        process.env["PROGRAMFILES(X86)"] &&
          path.join(process.env["PROGRAMFILES(X86)"], "Google", "Chrome", "Application", "chrome.exe"),
        process.env.LOCALAPPDATA &&
          path.join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe"),
        process.env.PROGRAMFILES &&
          path.join(process.env.PROGRAMFILES, "Microsoft", "Edge", "Application", "msedge.exe"),
        process.env["PROGRAMFILES(X86)"] &&
          path.join(process.env["PROGRAMFILES(X86)"], "Microsoft", "Edge", "Application", "msedge.exe"),
        process.env.LOCALAPPDATA &&
          path.join(process.env.LOCALAPPDATA, "Microsoft", "Edge", "Application", "msedge.exe"),
      ].filter(Boolean)
    : [
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Chromium.app/Contents/MacOS/Chromium",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        "/usr/bin/google-chrome",
        "/usr/bin/microsoft-edge",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
      ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  const commands = process.platform === "win32"
    ? ["chrome.exe", "msedge.exe", "chromium.exe"]
    : ["google-chrome", "chromium", "chromium-browser"];
  for (const cmd of commands) {
    if (hasCommand(cmd)) return cmd;
  }
  return null;
}

function renderMermaidToSvg(code, idx, tmpDir) {
  const input = path.join(tmpDir, `diagram-${idx}.mmd`);
  const output = path.join(tmpDir, `diagram-${idx}.svg`);
  fs.writeFileSync(input, code, "utf8");
  execFileSync("mmdc", ["-i", input, "-o", output, "-b", "transparent"], {
    stdio: "pipe",
  });
  return fs.readFileSync(output, "utf8");
}

function formatInline(raw) {
  // Preserve explicit <br/> tags commonly used in markdown tables.
  const brToken = "\u0000BR\u0000";
  let s = raw.replace(/<br\s*\/?>/gi, brToken);
  s = escapeHtml(s);
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(new RegExp(brToken, "g"), "<br/>");
  return s;
}

function splitTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((c) => c.trim());
}

function isSeparatorRow(line) {
  return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(line.trim());
}

function markdownToHtml(md, { useMmdc, mermaidCdn, tmpDir }) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;
  let diagramIdx = 0;
  let usedMermaidFallback = false;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Fenced code block (including mermaid)
    const fence = line.match(/^(\s*)```(\w*)\s*$/);
    if (fence) {
      const lang = fence[2].toLowerCase();
      const body = [];
      i++;
      while (i < lines.length && !lines[i].match(/^\s*```\s*$/)) {
        // Strip matching indentation if code block was inside a list item.
        body.push(lines[i].startsWith(fence[1]) ? lines[i].slice(fence[1].length) : lines[i]);
        i++;
      }
      i++; // skip closing fence
      const code = body.join("\n");

      if (lang === "mermaid") {
        diagramIdx++;
        if (useMmdc) {
          try {
            const svg = renderMermaidToSvg(code, diagramIdx, tmpDir);
            out.push(
              `<div class="diagram-block"><p class="diagram-caption">Diagram ${diagramIdx}</p>${svg}</div>`
            );
            continue;
          } catch (err) {
            console.warn(`[warn] mmdc failed on diagram ${diagramIdx}: ${err.message}`);
          }
        }
        usedMermaidFallback = true;
        if (mermaidCdn) {
          out.push(
            `<div class="diagram-block"><p class="diagram-caption">Diagram ${diagramIdx}</p><pre class="mermaid">${escapeHtml(code)}</pre></div>`
          );
        } else {
          out.push(
            `<div class="diagram-block"><p class="diagram-caption">Diagram ${diagramIdx} (Mermaid source — install @mermaid-js/mermaid-cli or pass --mermaid-cdn for SVG)</p><pre style="text-align:left;white-space:pre-wrap;margin:0;"><code>${escapeHtml(code)}</code></pre></div>`
          );
        }
      } else {
        out.push(`<pre style="background:#f8fafc;padding:10px;border-radius:4px;overflow-wrap:anywhere;"><code>${escapeHtml(code)}</code></pre>`);
      }
      continue;
    }

    // Horizontal rule
    if (/^---+\s*$/.test(line.trim())) {
      out.push('<hr style="border:0;border-top:1px solid #e5e7eb;margin:16px 0;" />');
      i++;
      continue;
    }

    // Headings (skip duplicate H1 only if it matches header — keep as h2/h3 cleanly)
    const h = line.match(/^(#{1,4})\s+(.+)$/);
    if (h) {
      const level = Math.min(h[1].length + 1, 4); // doc header already renders H1
      out.push(`<h${level}>${formatInline(h[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith(">")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      out.push(`<div class="callout">${qLines.map(formatInline).join("<br/>")}</div>`);
      continue;
    }

    // Table
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isSeparatorRow(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      i += 2; // skip header + separator
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((c) => `<th>${formatInline(c)}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody>`;
      out.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    // Unordered list (supports checkbox syntax [ ] / [x])
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        let item = lines[i].replace(/^\s*[-*]\s+/, "");
        item = item.replace(/^\[x\]\s+/i, "[done] ").replace(/^\[\s\]\s+/, "[ ] ");
        items.push(`<li>${formatInline(item)}</li>`);
        i++;
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const item = lines[i].replace(/^\s*\d+\.\s+/, "");
        items.push(`<li>${formatInline(item)}</li>`);
        i++;
      }
      out.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !lines[i].trim().startsWith("```") &&
      !/^---+\s*$/.test(lines[i].trim()) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isSeparatorRow(lines[i + 1]))
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    if (pLines.length) {
      out.push(`<p>${pLines.map(formatInline).join(" ")}</p>`);
    } else {
      // Safety guard against unexpected line consuming stall.
      out.push(`<p>${formatInline(line.trim())}</p>`);
      i++;
    }
  }

  return { html: out.join("\n"), usedMermaidFallback };
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  if (positional.length < 1) {
    console.error(
      'Usage: node export-pdf.mjs <input.md> [output.pdf] [--project "Name"] [--title "Title"] [--stage "Stage"] [--status "Status"] [--mermaid-cdn] [--html-only]'
    );
    process.exit(1);
  }

  const inputPath = path.resolve(positional[0]);
  if (!fs.existsSync(inputPath)) {
    console.error(`Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const inputExtension = path.extname(inputPath);
  const inputStem = inputExtension
    ? inputPath.slice(0, -inputExtension.length)
    : inputPath;
  const outputPath = path.resolve(positional[1] || `${inputStem}.pdf`);
  const htmlOutputPath = path.extname(outputPath).toLowerCase() === ".pdf"
    ? `${outputPath.slice(0, -4)}.html`
    : outputPath;
  const finalOutputPath = flags.htmlOnly ? htmlOutputPath : outputPath;
  const canonicalInput = fs.realpathSync(inputPath);
  let canonicalOutput = path.resolve(finalOutputPath);
  let outputAliasesInput = false;
  if (fs.existsSync(finalOutputPath)) {
    const inputStats = fs.statSync(inputPath);
    const outputStats = fs.statSync(finalOutputPath);
    outputAliasesInput = inputStats.dev === outputStats.dev &&
      inputStats.ino !== 0 && inputStats.ino === outputStats.ino;
    canonicalOutput = fs.realpathSync(finalOutputPath);
  }
  const normalizedInput = process.platform === "win32" ? canonicalInput.toLowerCase() : canonicalInput;
  const normalizedOutput = process.platform === "win32"
    ? canonicalOutput.toLowerCase()
    : canonicalOutput;
  if (outputAliasesInput || normalizedInput === normalizedOutput) {
    console.error("Input and output paths must be different; the source file was not changed.");
    process.exit(1);
  }
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "yoncraft-pdf-"));

  try {
    const md = fs.readFileSync(inputPath, "utf8");
    const useMmdc = hasCommand("mmdc");
    const { html: contentHtml, usedMermaidFallback } = markdownToHtml(md, {
      useMmdc,
      mermaidCdn: flags.mermaidCdn,
      tmpDir,
    });

    const projectName = flags.project || path.basename(path.dirname(inputPath)) || "Project";
    const docTitle = flags.title || path.basename(inputPath, path.extname(inputPath));
    const stageLabel = flags.stage || "Source of Truth";
    const status = flags.status || "active";
    const date = flags.date || new Date().toISOString().slice(0, 10);

    let html = fs
      .readFileSync(TEMPLATE_PATH, "utf8")
      .replaceAll("{{PROJECT_NAME}}", escapeHtml(projectName))
      .replaceAll("{{DOC_TITLE}}", escapeHtml(docTitle))
      .replaceAll("{{STAGE_LABEL}}", escapeHtml(stageLabel))
      .replaceAll("{{STATUS}}", escapeHtml(status))
      .replaceAll("{{DATE}}", escapeHtml(date))
      .replace("{{CONTENT_HTML}}", contentHtml);

    if (flags.mermaidCdn && usedMermaidFallback) {
      const script = `<script type="module">import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11.16.1/dist/mermaid.esm.min.mjs'; mermaid.initialize({ startOnLoad: true, securityLevel: 'strict', theme: 'neutral' });</script>`;
      html = html.replace("</body>", `${script}\n</body>`);
    }

    const htmlPath = flags.htmlOnly ? htmlOutputPath : path.join(tmpDir, "doc.html");
    fs.writeFileSync(htmlPath, html, "utf8");

    if (flags.htmlOnly) {
      console.log(`[ok] HTML written: ${htmlPath}`);
      return;
    }

    const chrome = findChrome();
    if (!chrome) {
      console.error(
        "No Chrome/Chromium binary found. Install Chrome or rerun with --html-only."
      );
      process.exit(1);
    }

    const chromeArgs = [
      "--headless=new",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--no-pdf-header-footer",
      `--print-to-pdf=${outputPath}`,
    ];
    if (flags.mermaidCdn && usedMermaidFallback) {
      chromeArgs.push("--virtual-time-budget=8000");
    }
    chromeArgs.push(pathToFileURL(htmlPath).href);

    execFileSync(chrome, chromeArgs, { stdio: "pipe" });

    const stats = fs.statSync(outputPath);
    console.log(`[ok] PDF written: ${outputPath} (${stats.size} bytes)`);
    if (usedMermaidFallback && !flags.mermaidCdn) {
      console.log(
        "[note] mmdc not found; Mermaid blocks kept as source. Install @mermaid-js/mermaid-cli or pass --mermaid-cdn for rendered SVG."
      );
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
