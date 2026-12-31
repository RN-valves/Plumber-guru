import React from "react";
import { Lightbulb } from "lucide-react";
import { slugifyBlog } from "@/lib/blog-posts";

type MarkdownContentProps = {
  content: string;
};

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:")
  ) {
    return true;
  }
  return false;
}

function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  return (
    isSafeUrl(trimmed) ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)
  );
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern =
    /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*([^*]+)\*|_([^_]+)_)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3].trim();
      if (isSafeUrl(href)) {
        const isExternal = href.startsWith("http");
        nodes.push(
          <a
            key={`link-${keyIdx++}`}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="font-medium text-[#1E40AF] underline decoration-blue-300 underline-offset-2 hover:text-[#2563EB] dark:text-blue-400"
          >
            {label}
          </a>
        );
      } else {
        nodes.push(label);
      }
    } else if (match[4] || match[5]) {
      nodes.push(
        <strong
          key={`strong-${keyIdx++}`}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {match[4] ?? match[5]}
        </strong>
      );
    } else if (match[6]) {
      nodes.push(
        <code
          key={`code-${keyIdx++}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.875em] text-[#1E40AF] dark:bg-slate-800 dark:text-blue-300"
        >
          {match[6]}
        </code>
      );
    } else if (match[7] || match[8]) {
      nodes.push(<em key={`em-${keyIdx++}`}>{match[7] ?? match[8]}</em>);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  return /^\|?[\s:-]+(\|[\s:-]+)+\|?$/.test(trimmed);
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const lines = content.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  const headingSeen = new Map<string, number>();

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      elements.push(
        <pre
          key={`pre-${blockKey++}`}
          className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-4 text-xs sm:text-sm text-slate-100 dark:border-slate-800"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      elements.push(
        <hr
          key={`hr-${blockKey++}`}
          className="my-6 border-slate-200 dark:border-slate-800"
        />
      );
      i++;
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.+?)\s*#*$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].trim();
      const plainLabel = headingText.replace(/[*_`]/g, "").trim();

      if (level <= 2) {
        const baseId = slugifyBlog(plainLabel) || `section-${blockKey}`;
        const count = headingSeen.get(baseId) ?? 0;
        headingSeen.set(baseId, count + 1);
        const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
        elements.push(
          <h2
            key={`h2-${blockKey++}`}
            id={id}
            className="scroll-mt-24 pt-4 font-heading text-2xl font-bold leading-snug text-slate-900 dark:text-white"
          >
            {renderInline(headingText)}
          </h2>
        );
      } else if (level === 3) {
        elements.push(
          <h3
            key={`h3-${blockKey++}`}
            className="pt-2 font-heading text-xl font-bold leading-snug text-slate-900 dark:text-white"
          >
            {renderInline(headingText)}
          </h3>
        );
      } else {
        elements.push(
          <h4
            key={`h4-${blockKey++}`}
            className="pt-1 font-heading text-lg font-semibold text-slate-900 dark:text-white"
          >
            {renderInline(headingText)}
          </h4>
        );
      }
      i++;
      continue;
    }

    // Standalone image ![alt](src)
    const imageMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(trimmed);
    if (imageMatch) {
      const alt = imageMatch[1] || "Blog illustration";
      const src = imageMatch[2].trim();
      if (isSafeImageSrc(src)) {
        elements.push(
          <figure
            key={`img-${blockKey++}`}
            className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              loading="lazy"
              className="aspect-[16/9] w-full object-cover"
            />
            {alt ? (
              <figcaption className="border-t border-slate-200 px-4 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                {alt}
              </figcaption>
            ) : null}
          </figure>
        );
      }
      i++;
      continue;
    }

    // Blockquote / Callout
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      elements.push(
        <blockquote
          key={`bq-${blockKey++}`}
          className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-5 dark:border-blue-900/60 dark:bg-blue-950/30"
        >
          <div className="flex items-start gap-3">
            <Lightbulb
              className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]"
              aria-hidden="true"
            />
            <div className="space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {quoteLines.map((qLine, idx) => (
                <p key={idx}>{renderInline(qLine)}</p>
              ))}
            </div>
          </div>
        </blockquote>
      );
      continue;
    }

    // GFM Table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (
        i < lines.length &&
        lines[i].trim().includes("|") &&
        lines[i].trim() !== ""
      ) {
        rows.push(parseTableRow(lines[i]));
        i++;
      }
      elements.push(
        <div
          key={`tbl-${blockKey++}`}
          className="overflow-x-auto scroll-touch rounded-xl border border-slate-200 dark:border-slate-800"
        >
          <table className="w-full min-w-[500px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-[#EFF6FF] text-xs font-bold uppercase tracking-wide text-[#1E3A8A] dark:border-slate-800 dark:bg-slate-900 dark:text-blue-300">
                {headers.map((header, hIdx) => (
                  <th key={hIdx} className="px-4 py-3">
                    {renderInline(header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-colors"
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 align-top ${
                        cIdx === 0
                          ? "font-semibold text-slate-900 dark:text-white"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*+]\s+/, ""));
        i++;
      }
      elements.push(
        <ul key={`ul-${blockKey++}`} className="space-y-2.5 pl-1 pt-1">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
            >
              <span
                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#2563EB]"
                aria-hidden="true"
              />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${blockKey++}`} className="space-y-2.5 pl-1 pt-1">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 text-[15px] sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-[#1E40AF] dark:bg-blue-950 dark:text-blue-300">
                {idx + 1}
              </span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,4}\s+|[-*+]\s+|\d+\.\s+|>|```|!\[|(-{3,}|\*{3,}|_{3,})$)/.test(
        lines[i].trim()
      )
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    elements.push(
      <p
        key={`p-${blockKey++}`}
        className="text-[15px] sm:text-base leading-[1.78] text-slate-700 dark:text-slate-300"
      >
        {renderInline(paraLines.join(" "))}
      </p>
    );
  }

  return <div className="space-y-5">{elements}</div>;
}
