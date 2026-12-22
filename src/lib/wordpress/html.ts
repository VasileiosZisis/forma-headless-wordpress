import sanitizeHtml from 'sanitize-html';

export function editorialHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      'p', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'em', 'strong',
      'b', 'i', 's', 'sub', 'sup', 'br', 'hr', 'blockquote', 'cite', 'pre', 'code',
      'div', 'figure', 'figcaption', 'img',
    ],
    allowedAttributes: {
      '*': ['class'],
      a: ['href', 'title'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'decoding', 'srcset', 'sizes'],
      ol: ['start', 'reversed'],
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowedSchemesByTag: { img: ['https', 'http'] },
    allowProtocolRelative: false,
    transformTags: {
      h1: 'h2',
      img: sanitizeHtml.simpleTransform('img', { loading: 'lazy', decoding: 'async' }),
    },
  });
}

export function plainText(html: string) {
  const clean = sanitizeHtml(html.replace(/<\/(?:p|div|li|h[1-6])>/gi, ' '), {
    allowedTags: [],
    allowedAttributes: {},
  });
  return clean.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (original, entity: string) => {
    const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
    if (entity[0] !== '#') return named[entity.toLowerCase()] ?? original;
    const hex = entity[1].toLowerCase() === 'x';
    const value = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : original;
  }).replace(/\s+/g, ' ').trim();
}
