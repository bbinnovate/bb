import type { Block, ListItem } from '@/lib/cms';

// Text blocks come from your editor with a little inline HTML. Keep links, bold and italics, drop everything else.
const clean = (h = '') => h.replace(/<(\/?)(\w+)([^>]*)>/g, (_, end: string, tag: string, attrs: string) => {
  const t = tag.toLowerCase(); if (t == 'br') return '<br>'; if (['b', 'strong', 'i', 'em'].includes(t)) return `<${end}${t}>`;
  if (t != 'a') return ''; if (end) return '</a>'; const href = /href="((?:https?:|mailto:|tel:|\/)[^"]*)"/i.exec(attrs)?.[1]; return href ? `<a href="${href}" rel="noopener">` : '<a>';
}).replace(/&nbsp;/g, ' ');
const Html = ({ as: Tag = 'p', html, className }: { as?: 'p' | 'h2' | 'h3' | 'span'; html?: string; className?: string }) => <Tag className={className} dangerouslySetInnerHTML={{ __html: clean(html) }} />;
const item = (i: ListItem) => typeof i == 'string' ? i : i.content;

export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="grid max-w-[40em] gap-5 text-xl leading-normal [&_a]:font-bold">
      {blocks.map((b, i) => {
        if (b.type == 'header') return <Html key={i} as="h2" html={(b.data.text || '').replace(/:$/, '')} className="small-h mt-6 first:mt-0" />;
        if (b.type == 'list') { const L = b.data.style == 'ordered' ? 'ol' : 'ul'; return <L key={i} className="grid gap-2">{b.data.items?.map((x, k) => <li key={k} className="relative pl-7"><i aria-hidden="true" className="absolute top-[.5em] left-0 h-3 w-4 bg-gold [clip-path:polygon(0_0,55%_0,100%_50%,55%_100%,0_100%)]" /><Html as="span" html={item(x)} /></li>)}</L> }
        return b.data.text ? <Html key={i} html={b.data.text} /> : null;
      })}
    </div>
  );
}
