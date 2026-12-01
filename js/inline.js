import { pageCaret } from './page-caret.js?v=ee3e8cce';
import { markerPath } from './bullets.js?v=ee3e8cce';
// Edit one text column on the page. The project still stores ordinary mini-Markdown.
import { parseInline } from './md.js?v=ee3e8cce';

const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const bullet = /^(?:[□▪●–★✦•][ \t]?|(?:[-*+]|\d+[.)]) )/u;

function runsToSource(runs) {
  return runs.map(({t, b, i}) => {
    const mark = (b ? '**' : '') + (i ? '*' : '');
    return mark ? t.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, a, body, z) => body ? a + mark + body + mark + z : t) : t;
  }).join('');
}

function editableLine(source) {
  const prefix = source.match(bullet)?.[0] || '';
  const raw = source.slice(prefix.length);
  const runs = parseInline(raw);
  // Noncanonical source (links, escapes, alternative delimiters) stays literal
  // rather than silently rewriting it when the author edits a different word.
  if (runsToSource(runs) !== raw) return escape(source);
  return escape(prefix) + runs.map(({t,b,i}) => (b ? '<b>' : '') + (i ? '<i>' : '') +
    escape(t) + (i ? '</i>' : '') + (b ? '</b>' : '')).join('');
}

// Native editing can leave inline siblings at the root (e.g. Select All + type).
// They are one line, not one paragraph per styling span.
function rowsOf(editor) {
  const rows = [];
  let inline = [];
  for (const node of editor.childNodes) {
    if (node.nodeName === 'DIV' || node.nodeName === 'P') {
      if (inline.length) rows.push(inline);
      inline = [];
      rows.push([node]);
    } else inline.push(node);
  }
  if (inline.length) rows.push(inline);
  return rows;
}

function readLine(nodes) {
  const runs = [];
  function visit(node, bold = false, italic = false) {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = node.data.replace(/\u00a0/g, ' ');
      const last = runs.at(-1);
      if (last && last.b === bold && last.i === italic) last.t += t;
      else runs.push({t, b:bold, i:italic});
      return;
    }
    if (node.nodeName === 'BR') {
      if (node.nextSibling) runs.push({t:'\n'});
      return;
    }
    const weight = node.style?.fontWeight, style = node.style?.fontStyle;
    for (const child of node.childNodes) visit(child,
      weight ? weight === 'bold' || Number(weight) >= 600 : bold || /^(B|STRONG)$/.test(node.nodeName),
      style ? style === 'italic' : italic || /^(I|EM)$/.test(node.nodeName));
  }
  nodes.forEach(node => visit(node));
  const prefix = runs[0]?.t.match(bullet)?.[0] || '';
  if (prefix) runs[0].t = runs[0].t.slice(prefix.length);
  return prefix + runsToSource(runs);
}

function markerMask(path) {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="' + path + '"/></svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

let active;
export function refreshInline() { active?.reposition?.(); }
export function closeInline() { active?.close(); }

function mobileHeader(labels,index,switchTo,t) {
  const header=document.createElement('header');
  if (labels.length>1) {
    const choose=document.createElement('select');
    choose.setAttribute('aria-label',t('Поле ввода'));
    labels.forEach((label,i)=>choose.add(new Option(label,String(i),false,i===index)));
    choose.onchange=()=>switchTo(+choose.value); header.append(choose);
    for (const [delta,name,glyph] of [[-1,'Назад','‹'],[1,'Дальше','›']]) {
      const button=document.createElement('button');
      button.textContent=glyph;button.setAttribute('aria-label',t(name));
      button.disabled=!labels[index+delta];button.onclick=()=>switchTo(index+delta);header.append(button);
    }
  } else {
    const title=document.createElement('b');title.textContent=labels[0];header.append(title);
  }
  const back=document.createElement('button');back.textContent=t('На страницу');back.className='back-page';
  back.onclick=closeInline;header.append(back);
  return header;
}

// Store row and character, not DOM nodes: the editor is rebuilt on return.
function caretPoint(editor,node,offset) {
  if (!node || !editor.contains(node)) return null;
  if (node===editor) {
    const index=Math.min(offset,editor.childNodes.length-1);
    return {row:Math.max(0,index),ch:offset>index ? editor.childNodes[index]?.textContent.length || 0 : 0};
  }
  let row=node;
  while(row.parentNode!==editor) row=row.parentNode;
  const range=document.createRange();range.selectNodeContents(row);range.setEnd(node,offset);
  return {row:Array.prototype.indexOf.call(editor.childNodes,row),ch:range.toString().length};
}
function restorePoint(editor,p) {
  const row=editor.childNodes[Math.min(p.row,editor.childNodes.length-1)] || editor;
  const walker=document.createTreeWalker(row,NodeFilter.SHOW_TEXT);
  let node=row.nodeType===Node.TEXT_NODE ? row : walker.nextNode(),left=p.ch;
  while(node && left>node.length && walker.nextNode()) {left-=node.length;node=walker.currentNode;}
  return node ? [node,Math.min(node.length,left)] : [row,0];
}

export function editColumn({markerEm,source,geometry,paper,ink,font,fontSize,leading,align,label,t,onInput,onClose,point,
  mobile,angle,bold,plain,lists,single,index,labels,switchTo,position}) {
  closeInline();
  const editor = document.createElement('div');
  editor.className = 'inline-copy';
  editor.contentEditable = plain ? 'plaintext-only' : 'true';
  editor.role = 'textbox';
  editor.setAttribute('aria-multiline', 'true');
  editor.setAttribute('aria-label', label);
  editor.innerHTML = source.split('\n').map(s => '<div>' + ((plain ? escape(s) : editableLine(s)) || '<br>') + '</div>').join('');
  const layer = document.createElement('div');
  const vertical = angle !== 0;
  const caret = mobile ? null : pageCaret(editor,layer,angle);
  layer.style.setProperty('--page-ink',ink);
  function positionEditor() {
    const bounds = geometry();
    if (!bounds) return;
    const { rect, scale, viewport, handles } = bounds;
    // Holes in the hit surface leave the original resize controls usable at every zoom.
    const pathRect=(x,y,w,h)=>`M ${x} ${y} h ${w} v ${h} h -${w} Z`;
    const holes=handles.map(r=>pathRect(r.left-viewport.left,r.top-viewport.top,r.width,r.height));
    layer.style.clipPath='path(evenodd, "'+[pathRect(0,0,viewport.width,viewport.height),...holes].join(' ')+'")';
    Object.assign(layer.style, {left:viewport.left+'px', top:viewport.top+'px',
      width:viewport.width+'px', height:viewport.height+'px'});
    Object.assign(editor.style, {left:(rect.left-viewport.left+(angle>0 ? rect.width : 0))+'px',
      top:(rect.top-viewport.top+(angle<0 ? rect.height : 0))+'px',
      width:(vertical ? rect.height : rect.width)+'px', height:(vertical ? rect.width : rect.height)+'px',
      fontSize:(fontSize*scale)+'px', lineHeight:(leading*scale)+'px'});
    caret.update(bounds);
  }
  Object.assign(editor.style, {transform:vertical && !mobile ? 'rotate('+angle+'deg)' : '', transformOrigin:'top left',
    fontWeight:bold ? 'bold':'normal', background:paper, color:ink, fontFamily:font, textAlign:align === 'force' ? 'justify' : align});
  // Decorate the real prefix without changing editable nodes, offsets or native undo.
  editor.style.setProperty('--mark-size', markerEm + 'em');
  function paintMarkers() {
    if (!lists || !globalThis.CSS?.highlights || !globalThis.Highlight) return;
    const glyphs = new Highlight();
    for (const line of [editor, ...editor.children]) {
      if (line !== editor && !['P','DIV'].includes(line.tagName)) continue;
      const node = line.firstChild;
      const first = node?.nodeType === Node.TEXT_NODE ? node :
        node && !['DIV','P'].includes(node.nodeName) ? document.createTreeWalker(node,NodeFilter.SHOW_TEXT).nextNode() : null;
      const mark = first?.data.match(bullet)?.[0]?.trim();
      const path = mark && markerPath(mark,100);
      line.classList.toggle('draw-marker', !!path);
      if (!path) continue;
      line.style.setProperty('--marker-mask', markerMask(path));
      const r = document.createRange();
      r.setStart(first,0); r.setEnd(first,mark.length); glyphs.add(r);
    }
    CSS.highlights.set('copy-prefix',glyphs);
  }
  paintMarkers();
  const bar = document.createElement('div');
  bar.className = 'copy-tools';
  bar.hidden = true;
  bar.setAttribute('role','toolbar');
  bar.setAttribute('aria-label',t('Формат выделения'));
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'marker-toggle';
  toggle.textContent = t('Маркеры') + ' ▾';
  toggle.setAttribute('aria-expanded','false');
  const markers = document.createElement('div');
  markers.className = 'marker-options';
  markers.hidden = true;
  markers.setAttribute('role','group');
  markers.setAttribute('aria-label',t('Маркеры'));
  function showMarkers(open) {
    markers.hidden = !open;
    toggle.setAttribute('aria-expanded',String(open));
  }
  for (const [cmd, glyph, name] of [['bold','B','Жирный'],['italic','I','Курсив'],['▪','▪','Квадрат'],['●','●','Точка'],['–','–','Тире'],['★','★','Пятиконечная звезда'],['✦','✦','Четырёхконечная звезда'],['□','□','Список для отметок']]) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.dataset.cmd = cmd; btn.textContent = glyph;
    btn.title = t(name); btn.setAttribute('aria-label',t(name));
    if (cmd === 'bold' && bold) continue;
    if (cmd === 'bold' || cmd === 'italic') bar.append(btn);
    else {
      btn.textContent = '';
      btn.style.setProperty('--marker-mask',markerMask(markerPath(cmd,100)));
      markers.append(btn);
    }
  }
  if (lists) bar.append(toggle, markers);
  const panel=document.createElement('section');
  function fitViewport() {
    const vp=window.visualViewport;
    panel.style.top=(vp?.offsetTop || 0)+'px';panel.style.height=(vp?.height || innerHeight)+'px';
  }
  if (mobile) {
    panel.className='mobile-copy-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',label);
    panel.append(mobileHeader(labels,index,switchTo,t),editor,bar);document.body.append(panel);
    fitViewport();window.visualViewport?.addEventListener('resize',fitViewport);
    window.visualViewport?.addEventListener('scroll',fitViewport);
  } else {
    layer.className = 'desktop-copy-layer';
    layer.classList.toggle('from-hover',!!document.querySelector('.blk.sel:hover'));
    layer.append(editor); document.body.append(layer,bar);
    positionEditor();
  }
  const selection = () => document.getSelection();
  let held, saved=position;
  const refresh = () => {
    const s = selection();
    const painted=caret?.paint(s);
    if (mobile && s.rangeCount && editor.contains(s.anchorNode) && editor.contains(s.focusNode)) {
      saved={anchor:caretPoint(editor,s.anchorNode,s.anchorOffset),focus:caretPoint(editor,s.focusNode,s.focusOffset)};
    }
    if (plain || !s.rangeCount || s.isCollapsed || !editor.contains(s.anchorNode) || !editor.contains(s.focusNode)) {
      bar.hidden = true; showMarkers(false); return;
    }
    held = s.getRangeAt(0).cloneRange();
    if (caret && !painted) { bar.hidden=true; return; }
    const r = painted || held.getBoundingClientRect();
    bar.hidden = false;
    if(caret){
      const {page:element, viewport:view}=geometry();
      const page=element.getBoundingClientRect();
      const left=Math.max(0,page.left,view.left), right=Math.min(innerWidth,page.right,view.right);
      const top=Math.max(0,page.top,view.top), bottom=Math.min(innerHeight,page.bottom,view.bottom);
      bar.style.left=Math.max(left,Math.min(right-bar.offsetWidth,r.left))+'px';
      const above=r.top-bar.offsetHeight-4;
      bar.style.top=Math.max(top,Math.min(bottom-bar.offsetHeight,above>=top?above:r.bottom+4))+'px';
    }
  };
  const sync = () => {
    paintMarkers();
    const value=plain ? editor.innerText.replace(/\r\n/g,'\n') : rowsOf(editor).map(readLine).join('\n');
    onInput(single ? value.replace(/\n/g,' ') : value);
  };
  bar.onpointerdown = e => e.preventDefault(); // keep selection in the editable text
  bar.onclick = e => {
    if (e.target.closest('button') === toggle) { showMarkers(markers.hidden); refresh(); return; }
    const cmd = e.target.closest('button')?.dataset.cmd;
    if (!cmd || !held) return;
    const s = selection(); s.removeAllRanges(); s.addRange(held);
    if (cmd === 'bold' || cmd === 'italic') document.execCommand(cmd);
    else {
      const lines = rowsOf(editor).filter(nodes => nodes.some(node => held.intersectsNode(node)));
      const remove = lines.every(nodes => readLine(nodes).match(bullet)?.[0].trim() === cmd);
      for (const nodes of lines.reverse()) {
        const line = nodes[0];
        const first = line.nodeType === Node.TEXT_NODE ? line : document.createTreeWalker(line,NodeFilter.SHOW_TEXT).nextNode();
        const range = document.createRange(); range.selectNodeContents(line); range.collapse(true);
        if (first) { range.setStart(first,0); range.setEnd(first,(first.data.match(bullet)?.[0] || '').length); }
        s.removeAllRanges(); s.addRange(range); document.execCommand('insertText', false, remove ? '' : cmd + ' ');
      }
    }
    showMarkers(false); sync(); refresh();
  };
  editor.oninput = sync;
  editor.onpaste = e => {e.preventDefault(); document.execCommand('insertText', false, single ? e.clipboardData.getData('text/plain').replace(/[\r\n]+/g,' ') : e.clipboardData.getData('text/plain'));};
  editor.ondrop = e => e.preventDefault();
  editor.onkeydown = e => {
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      if (!markers.hidden) { showMarkers(false); refresh(); } else closeInline();
      return;
    }
    if (e.key==='Tab' && labels.length>1 && !e.isComposing) {
      const next=index+(e.shiftKey ? -1 : 1);
      if (labels[next]) {e.preventDefault();switchTo(next);}
      else if (!mobile) closeInline();
      return;
    }
    if (single && e.key==='Enter' && !e.isComposing) {e.preventDefault();closeInline();return;}
    if (!lists || e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    const s=selection(); if (!s.isCollapsed || !s.rangeCount) return;
    let line=s.anchorNode;
    while(line && line.parentNode!==editor) line=line.parentNode;
    const prefix=line?.textContent.match(bullet)?.[0];
    if (!prefix) return;
    e.preventDefault();
    if (line.textContent===prefix) {
      const r=document.createRange();r.selectNodeContents(line);s.removeAllRanges();s.addRange(r);document.execCommand('delete');
    } else {
      document.execCommand('insertParagraph');
      const number = prefix.match(/^(\d+)([.)])/);
      document.execCommand('insertText',false,number ? (Number(number[1])+1)+number[2]+' ' : prefix.trimEnd()+' ');
    }
  };
  const outside = e => {if (!panel.contains(e.target) && !editor.contains(e.target) && !bar.contains(e.target)) closeInline();};
  const onScroll = e => { if (!panel.contains(e.target) && !editor.contains(e.target) && !bar.contains(e.target)) closeInline(); else refresh(); };
  const close = () => {
    refresh();
    active = null;
    document.removeEventListener('selectionchange',refresh);
    document.removeEventListener('pointerdown',outside,true);
    document.removeEventListener('focusin',outside,true);
    document.removeEventListener('scroll',onScroll,true);
    window.removeEventListener('resize',close);
    globalThis.CSS?.highlights?.delete('copy-prefix');
    window.visualViewport?.removeEventListener('resize',fitViewport);
    window.visualViewport?.removeEventListener('scroll',fitViewport);
    const state={...saved,scroll:editor.scrollTop};
    editor.remove();bar.remove();panel.remove();layer.remove();onClose(state);
  };
  active={close, reposition:mobile ? null : () => { positionEditor(); refresh(); }}; editor.focus({preventScroll:true});
  if (mobile && position?.anchor && position?.focus) {
    selection().setBaseAndExtent(...restorePoint(editor,position.anchor),...restorePoint(editor,position.focus));
    editor.scrollTop=position.scroll;
  }
  if (point && !mobile) {
    selection().collapse(...caret.nearest(point.x,point.y));
  }
  refresh();
  document.addEventListener('selectionchange',refresh);
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('focusin',outside,true);
  document.addEventListener('scroll',onScroll,true);
  if (!mobile) window.addEventListener('resize',close);
}
