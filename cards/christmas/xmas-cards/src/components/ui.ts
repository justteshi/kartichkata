import arrow from 'lucide-static/icons/arrow-up-right.svg?raw';
import snow from 'lucide-static/icons/snowflake.svg?raw';
import left from 'lucide-static/icons/chevron-left.svg?raw';
import right from 'lucide-static/icons/chevron-right.svg?raw';
import close from 'lucide-static/icons/x.svg?raw';

function icon(markup: string) {
  return markup.replace(/<!--[\s\S]*?-->/g, '').replace('<svg', '<svg aria-hidden="true" focusable="false"');
}

export const icons = {
  arrow: icon(arrow), snow: icon(snow), left: icon(left), right: icon(right), close: icon(close),
};

export function asset(path: string) {
  if (/^(https?:)?\/\//i.test(path)) return path;
  return import.meta.env.BASE_URL + path.replace(/^\//, '');
}

export function illustration(name: string, className = '') {
  return `<img class="${className}" src="${asset(`images/${name}.svg`)}" alt="" aria-hidden="true">`;
}

export const star = '<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M16 0c1.3 11 4.8 14.5 16 16-11.2 1.5-14.7 5-16 16C14.6 21 11 17.5 0 16 11 14.5 14.6 11 16 0Z"/></svg>';
export const flourish = `<span class="flourish" aria-hidden="true">${star}</span>`;
