import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

interface MockElement {
  id: string;
  tagName: string;
  innerHTML: string;
  textContent: string;
  value: string;
  style: Record<string, string>;
  dataset: Record<string, string>;
  attributes: Record<string, string>;
  classList: {
    set: Set<string>;
    add: (...cls: string[]) => void;
    remove: (...cls: string[]) => void;
    toggle: (cls: string, force?: boolean) => void;
    contains: (cls: string) => boolean;
  };
  children: MockElement[];
  parentElement: MockElement | null;
  offsetWidth: number;
  onclick: ((ev?: unknown) => void) | null;
  onchange: ((ev?: unknown) => void) | null;
  oninput: ((ev?: unknown) => void) | null;
  onkeydown: ((ev?: unknown) => void) | null;
  onmousemove: ((ev?: unknown) => void) | null;
  onmouseleave: ((ev?: unknown) => void) | null;
  appendChild: (child: MockElement) => MockElement;
  remove: () => void;
  click: () => void;
  setAttribute: (k: string, v: string) => void;
  getAttribute: (k: string) => string | undefined;
  closest: (sel: string) => MockElement | null;
  querySelector: (sel: string) => MockElement | null;
  querySelectorAll: (sel: string) => MockElement[];
  getContext: () => null;
  getBoundingClientRect: () => {left: number; top: number; width: number; height: number};
}

function createEl(tag = 'div', id = '', classes: string[] = []): MockElement {
  const cls = new Set(classes);
  const el: MockElement = {
    id,
    tagName: tag.toUpperCase(),
    innerHTML: '',
    textContent: '',
    value: '',
    style: {},
    dataset: {},
    attributes: {},
    classList: {
      set: cls,
      add: (...c) => c.forEach((x) => cls.add(x)),
      remove: (...c) => c.forEach((x) => cls.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (cls.has(c)) cls.delete(c);
          else cls.add(c);
        } else if (force) {
          cls.add(c);
        } else {
          cls.delete(c);
        }
      },
      contains: (c) => cls.has(c),
    },
    children: [],
    parentElement: null,
    offsetWidth: 100,
    onclick: null,
    onchange: null,
    oninput: null,
    onkeydown: null,
    onmousemove: null,
    onmouseleave: null,
    appendChild(child) {
      child.parentElement = el;
      el.children.push(child);
      return child;
    },
    remove() {},
    click() {
      if (el.onclick) el.onclick({target: el});
    },
    setAttribute(k, v) {
      el.attributes[k] = v;
    },
    getAttribute(k) {
      return el.attributes[k];
    },
    closest(sel) {
      if (sel.startsWith('.') && cls.has(sel.slice(1))) return el;
      return null;
    },
    querySelector(sel) {
      if (sel === 'i') return createEl('i');
      if (sel === '#route') return routeEl;
      return null;
    },
    querySelectorAll() {
      return [];
    },
    getContext() {
      return null;
    },
    getBoundingClientRect() {
      return {left: 0, top: 0, width: 200, height: 200};
    },
  };
  return el;
}

const routeEl = createEl('path', 'route');

function loadIndexRuntime() {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/);
  assert.ok(scriptMatch, 'index.html must contain the main inline <script>');

  const elements: Record<string, MockElement> = {
    '#mq': createEl('div', 'mq'),
    '#cats': createEl('div', 'cats'),
    '#q': createEl('input', 'q'),
    '#cards': createEl('div', 'cards'),
    '#ts': createEl('div', 'ts'),
    '#cartBtn': createEl('button', 'cartBtn'),
    '#cnt': createEl('b', 'cnt'),
    '#items': createEl('div', 'items'),
    '#sub': createEl('span', 'sub'),
    '#ship': createEl('span', 'ship'),
    '#tot': createEl('span', 'tot'),
    '#fb': createEl('i', 'fb'),
    '#zsel': createEl('select', 'zsel'),
    '#ov': createEl('div', 'ov'),
    '#dr': createEl('aside', 'dr'),
    '#md': createEl('div', 'md'),
    '#cx': createEl('button', 'cx'),
    '#go': createEl('button', 'go'),
    '#map': createEl('div', 'map'),
    '#zones': createEl('div', 'zones'),
    '#zdesc': createEl('div', 'zdesc'),
    '#route': routeEl,
    '#code': createEl('input', 'code'),
    '#trk': createEl('button', 'trk'),
    '#tl': createEl('div', 'tl'),
    '#hd': createEl('header', 'hd'),
    '#prog': createEl('div', 'prog'),
    '#top': createEl('button', 'top'),
    '#inicio .wrap': createEl('div'),
    '#disc': createEl('div', 'disc'),
    '.cur': createEl('div', '', ['cur']),
    '#bg': createEl('canvas', 'bg'),
  };
  elements['#disc'].parentElement = createEl('div');

  const store = new Map<string, string>();
  const clickedLinks: Array<{href: string; target: string; rel: string}> = [];

  const context: Record<string, unknown> = {
    console,
    Math,
    JSON,
    Array,
    Set,
    Number,
    String,
    Object,
    encodeURIComponent,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: () => 1,
    scrollY: 0,
    innerWidth: 1280,
    innerHeight: 800,
    performance: {now: () => 0},
    addEventListener: () => {},
    scrollTo: () => {},
    IntersectionObserver: class {
      observe() {}
      unobserve() {}
    },
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    },
    document: {
      documentElement: {scrollHeight: 2000},
      body: createEl('body'),
      querySelector: (sel: string) => elements[sel] ?? createEl('div'),
      querySelectorAll: (sel: string) => {
        if (sel === '.zone') return elements['#zones'].children;
        if (sel === '.pin') return elements['#map'].children;
        return [];
      },
      createElement: (tag: string) => {
        const el = createEl(tag);
        if (tag === 'a') {
          const anchor = el as MockElement & {href: string; target: string; rel: string};
          anchor.href = '';
          anchor.target = '';
          anchor.rel = '';
          anchor.click = () => {
            clickedLinks.push({href: anchor.href, target: anchor.target, rel: anchor.rel});
          };
          return anchor;
        }
        return el;
      },
    },
  };
  context.window = context;

  vm.createContext(context);
  vm.runInContext(scriptMatch[1], context);

  return {context, elements, clickedLinks, store};
}

describe('Dulce Tentacion single-index interactive logic', () => {
  it('exposes button handlers globally and initializes catalog & zones', () => {
    const {context, elements} = loadIndexRuntime();
    for (const fn of ['add', 'chg', 'info', 'closeAll', 'pick']) {
      assert.equal(typeof context[fn], 'function', `${fn} must be defined on window`);
    }
    assert.ok(elements['#cards'].innerHTML.includes('Pie de Limón de la Casa'));
    assert.equal(elements['#map'].children.length, 5, 'Should create 5 zone map pins');
    assert.ok(elements['#zdesc'].innerHTML.includes('Centro & Plaza 25 de Mayo'));
  });

  it('adds whole and slice items, updates totals, and applies free shipping above Bs. 150', () => {
    const {context, elements} = loadIndexRuntime();
    const add = context.add as (id: string, v: string) => void;
    const chg = context.chg as (i: number, d: number) => void;

    add('pie-limon-casa', 'Entero');
    assert.equal(String(elements['#cnt'].textContent), '1');
    assert.equal(elements['#sub'].textContent, 'Bs. 85');
    assert.equal(elements['#ship'].textContent, 'Bs. 5');
    assert.equal(elements['#tot'].textContent, 'Bs. 90');

    add('pie-limon-casa', 'Entero');
    assert.equal(String(elements['#cnt'].textContent), '2');
    assert.equal(elements['#sub'].textContent, 'Bs. 170');
    assert.equal(elements['#ship'].textContent, 'Gratis');
    assert.equal(elements['#tot'].textContent, 'Bs. 170');

    chg(0, -1);
    assert.equal(String(elements['#cnt'].textContent), '1');
    assert.equal(elements['#ship'].textContent, 'Bs. 5');
  });

  it('encodes WhatsApp checkout URL properly even with "&" in product and zone names', () => {
    const {context, elements, clickedLinks} = loadIndexRuntime();
    const add = context.add as (id: string, v: string) => void;

    add('pie-chocolate-nuez', 'Entero');
    elements['#go'].click();

    assert.equal(clickedLinks.length, 1);
    const url = clickedLinks[0].href;
    assert.ok(url.startsWith('https://wa.me/59174445257?text='));
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    assert.ok(decoded.includes('Pie de Chocolate & Nueces'));
    assert.ok(decoded.includes('Centro & Plaza 25 de Mayo'));
    assert.ok(decoded.includes('Total: Bs. 110'));
  });

  it('filters catalog by search term and triggers tracking timeline', () => {
    const {elements} = loadIndexRuntime();
    elements['#q'].value = 'maracuyá';
    elements['#q'].oninput?.();
    assert.ok(elements['#cards'].innerHTML.includes('Pie de Maracuyá Tropical'));
    assert.ok(!elements['#cards'].innerHTML.includes('Pie Clásico de Manzana'));

    elements['#code'].value = 'DT-2026';
    elements['#trk'].click();
    assert.ok(elements['#tl'].classList.contains('show'));
    assert.ok(elements['#ts'].textContent.includes('DT-2026'));
  });
});
