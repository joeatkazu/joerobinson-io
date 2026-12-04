import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import mdx from '@astrojs/mdx';

/**
 * Wrap every markdown table in a scrollable div so wide tables scroll
 * inside themselves instead of pushing the sheet sideways.
 */
// Copy each column's header text onto its body cells as data-label, so a
// narrow screen can stack a row into labelled lines instead of clipping columns.
function labelCells(table) {
  const text = (n) => (n.type === 'text' ? n.value : (n.children || []).map(text).join(''));
  const rows = (tag) => (table.children || []).filter((n) => n.tagName === tag)
    .flatMap((s) => (s.children || []).filter((r) => r.tagName === 'tr'));
  const head = rows('thead')[0];
  if (!head) return;
  const labels = head.children.filter((c) => c.tagName === 'th').map((c) => text(c).trim());
  for (const tr of rows('tbody')) {
    tr.children.filter((c) => c.tagName === 'td').forEach((td, i) => {
      td.properties = { ...(td.properties || {}), dataLabel: labels[i] || '' };
    });
  }
}

function rehypeWrapTables() {
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        walk(child);
        if (child.type === 'element' && child.tagName === 'table') {
          labelCells(child);
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-wrap'] },
            children: [child],
          };
        }
        return child;
      });
    };
    walk(tree);
  };
}

/**
 * Turn an image paragraph followed by an italic-only paragraph into
 * <figure><img><figcaption>, so case-study Markdown stays plain .md.
 * An image title of "wide" adds class="wide" for a full-width figure.
 */
function rehypeFigures() {
  // Whitespace and HTML comments (such as <!-- claim:C001 --> markers) don't count as content.
  const isWs = (n) =>
    (n.type === 'text' && !n.value.trim()) ||
    n.type === 'comment' ||
    (n.type === 'raw' && /^\s*<!--[\s\S]*-->\s*$/.test(n.value));
  const onlyChild = (p, tag) => {
    if (!p || p.type !== 'element' || p.tagName !== 'p') return null;
    const kids = p.children.filter((c) => !isWs(c));
    return kids.length === 1 && kids[0].type === 'element' && kids[0].tagName === tag ? kids[0] : null;
  };
  return (tree) => {
    const walk = (node) => {
      if (!node.children) return;
      const out = [];
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        const img = onlyChild(child, 'img');
        if (!img) {
          walk(child);
          out.push(child);
          continue;
        }
        let j = i + 1;
        while (j < node.children.length && isWs(node.children[j])) j++;
        const em = onlyChild(node.children[j], 'em');
        const wide = img.properties?.title === 'wide';
        if (wide) delete img.properties.title;
        const fig = {
          type: 'element',
          tagName: 'figure',
          properties: wide ? { className: ['wide'] } : {},
          children: [img],
        };
        if (em) {
          fig.children.push({ type: 'element', tagName: 'figcaption', properties: {}, children: [em] });
          i = j;
        }
        out.push(fig);
      }
      // Claim markers and editor notes are working notes: keep them out of the published HTML.
      node.children = out.filter(
        (n) => !(n.type === 'raw' && /^\s*<!--\s*(claim:|EDITOR)/.test(n.value)) &&
          !(n.type === 'comment' && /^\s*(claim:|EDITOR)/.test(n.value)),
      );
    };
    walk(tree);
  };
}

export default defineConfig({
  site: 'https://joerobinson.io',
  trailingSlash: 'never',
  markdown: {
    rehypePlugins: [rehypeWrapTables, rehypeFigures],
  },
  integrations: [
    tailwind({ applyBaseStyles: false }),
    mdx(),
  ],
  redirects: {
    '/blog/ai-visibility-tracking': '/blog/ai-prompt-sets',
    '/blog/internal-link-mapping-how-to-create-a-visual-link-map': '/blog/link-map',
    '/blog/why-ai-search-attribution-cannot-be-trusted': '/blog/ai-attribution-issues',
    '/why-seo-and-ai-search-attribution-cannot-be-trusted/': '/blog/ai-attribution-issues',
    '/message-mining-from-google-reviews/': '/blog/message-mining-from-google-reviews',
    '/link-map/': '/blog/link-map',
  },
});
