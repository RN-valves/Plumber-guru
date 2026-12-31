import { slugifyBlog } from "@/lib/blog-posts";

/**
 * Lightweight, universal HTML sanitizer for blog articles.
 * Strips executable tags, inline event handlers, and dangerous URL protocols
 * while preserving safe editorial markup (headings, tables, lists, links, images).
 */
export function sanitizeHtmlContent(rawHtml?: string | null): string {
  if (!rawHtml || typeof rawHtml !== "string") return "";

  let clean = rawHtml;

  // 1. Remove dangerous paired elements completely (including their inner content)
  clean = clean.replace(
    /<\s*(script|iframe|object|embed|applet|style|form|input|button|textarea|select|svg|math|template|noscript)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ""
  );

  // 2. Remove standalone / self-closing dangerous tags
  clean = clean.replace(
    /<\s*\/?\s*(script|iframe|object|embed|applet|style|form|input|button|textarea|select|meta|link|base|svg|math|template)\b[^>]*\/?>/gi,
    ""
  );

  // 3. Remove HTML comments
  clean = clean.replace(/<!--[\s\S]*?-->/g, "");

  // 4. Strip inline event handler attributes (onclick, onerror, onload, etc.)
  clean = clean.replace(
    /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi,
    ""
  );

  // 5. Strip dangerous protocols in href / src / xlink:href / poster / action
  clean = clean.replace(
    /\s+(href|src|xlink:href|poster|action|formaction)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*'|(?:javascript|vbscript|data:text\/html)[^\s>]*)/gi,
    ' $1="#"'
  );

  // 6. Strip CSS expression() / url(javascript:...) inside inline style attributes
  clean = clean.replace(
    /style\s*=\s*("[^"]*(?:expression\s*\(|javascript:|behavior\s*:|-moz-binding)[^"]*"|'[^']*(?:expression\s*\(|javascript:|behavior\s*:|-moz-binding)[^']*')/gi,
    ""
  );

  return clean;
}

export function isLikelyHtml(content?: string | null): boolean {
  if (!content) return false;
  return /<\s*(p|h[1-6]|div|ul|ol|li|blockquote|table|img|a|strong|em|br)\b[^>]*>/i.test(
    content
  );
}

/**
 * Adds stable `id` attributes to `<h2>` tags and extracts Table of Contents items,
 * plus wraps `<table>` elements in a horizontal scroll container.
 */
export function prepareHtmlForArticleRender(rawHtml: string): {
  html: string;
  tocItems: { id: string; label: string }[];
} {
  const sanitized = sanitizeHtmlContent(rawHtml);
  const tocItems: { id: string; label: string }[] = [];
  const seen = new Map<string, number>();

  const withHeadingIds = sanitized.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (_full, attrs: string, inner: string) => {
      const label = inner
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/\s+/g, " ")
        .trim();

      const existingIdMatch = /\bid=["']([^"']+)["']/i.exec(attrs);
      let id = existingIdMatch?.[1];
      if (!id) {
        const baseId = slugifyBlog(label) || `section-${tocItems.length + 1}`;
        const count = seen.get(baseId) ?? 0;
        seen.set(baseId, count + 1);
        id = count === 0 ? baseId : `${baseId}-${count + 1}`;
      }

      if (label) {
        tocItems.push({ id, label });
      }

      if (existingIdMatch) {
        return `<h2${attrs}>${inner}</h2>`;
      }
      return `<h2 id="${id}"${attrs}>${inner}</h2>`;
    }
  );

  const html = withHeadingIds.replace(
    /<table\b[^>]*>[\s\S]*?<\/table>/gi,
    (tableHtml) => `<div class="pg-table-scroll">${tableHtml}</div>`
  );

  return { html, tocItems };
}
