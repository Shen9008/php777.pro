'use strict';

/**
 * Extract inner HTML of the main article-prose block (handles nested divs).
 * @returns {{ innerHtml: string, outerStart: number, outerEnd: number } | null}
 */
function extractArticleProse(content) {
  const openRe = /<div class="article-prose(?: [^"]*)?">/;
  const openMatch = content.match(openRe);
  if (!openMatch) return null;

  const outerStart = content.indexOf(openMatch[0]);
  let i = outerStart + openMatch[0].length;
  let depth = 1;
  const innerStart = i;

  while (i < content.length && depth > 0) {
    const nextOpen = content.indexOf('<div', i);
    const nextClose = content.indexOf('</div>', i);
    if (nextClose === -1) return null;
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth += 1;
      i = nextOpen + 4;
    } else {
      depth -= 1;
      const closeEnd = nextClose + '</div>'.length;
      if (depth === 0) {
        return {
          innerHtml: content.slice(innerStart, nextClose).trim(),
          outerStart,
          outerEnd: closeEnd,
        };
      }
      i = closeEnd;
    }
  }
  return null;
}

module.exports = { extractArticleProse };