/**
 * Minimal DOM mock for Node's built-in test runner (no extra dependencies).
 *
 * Supports only what ControlPanel and App use: element creation, class and
 * attribute manipulation, child append, event listeners with dispatch, form
 * control properties (value/min/max/step/type), and a global document with
 * querySelector.
 */

class ClassList {
  constructor() {
    this._set = new Set();
  }
  add(name) {
    this._set.add(name);
  }
  remove(name) {
    this._set.delete(name);
  }
  toggle(name, force) {
    const shouldHave = force === undefined ? !this._set.has(name) : Boolean(force);
    if (shouldHave) this._set.add(name);
    else this._set.delete(name);
    return shouldHave;
  }
  contains(name) {
    return this._set.has(name);
  }
  get value() {
    return Array.from(this._set).join(' ');
  }
}

export class MockElement {
  constructor(tagName) {
    this.tagName = String(tagName).toUpperCase();
    this.children = [];
    this.parentNode = null;
    this.attributes = {};
    this.classList = new ClassList();
    this._listeners = {};
    this._textContent = '';
    // Form control properties.
    this.type = '';
    this.value = '';
    this.min = '';
    this.max = '';
    this.step = '';
    this.hidden = false;
  }

  set className(v) {
    this._className = v;
    this.classList = new ClassList();
    for (const name of String(v).split(/\s+/).filter(Boolean)) {
      this.classList.add(name);
    }
  }
  get className() {
    return this._className || '';
  }

  set textContent(v) {
    this._textContent = String(v);
    // Setting text content clears element children (as in the real DOM).
    this.children = [];
  }
  get textContent() {
    if (this.children.length > 0) {
      return this.children.map((c) => c.textContent).join('');
    }
    return this._textContent;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
  getAttribute(name) {
    return name in this.attributes ? this.attributes[name] : null;
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }
  append(...nodes) {
    for (const n of nodes) this.appendChild(n);
  }

  addEventListener(type, handler) {
    (this._listeners[type] = this._listeners[type] || []).push(handler);
  }

  /** Dispatch an event to this element's listeners of the given type. */
  dispatch(type, event = {}) {
    const evt = { type, stopPropagation() {}, ...event };
    for (const handler of this._listeners[type] || []) handler(evt);
  }

  /** Depth-first search for the first descendant matching a selector. */
  querySelector(selector) {
    for (const child of this.children) {
      if (child._matches(selector)) return child;
      const nested = child.querySelector(selector);
      if (nested) return nested;
    }
    return null;
  }

  querySelectorAll(selector) {
    const out = [];
    for (const child of this.children) {
      if (child._matches(selector)) out.push(child);
      out.push(...child.querySelectorAll(selector));
    }
    return out;
  }

  _matches(selector) {
    if (selector.startsWith('.')) return this.classList.contains(selector.slice(1));
    if (selector.startsWith('#')) return this.attributes.id === selector.slice(1);
    return this.tagName === selector.toUpperCase();
  }
}

export class MockDocument {
  constructor() {
    this.body = new MockElement('body');
    this._byId = {};
  }
  createElement(tag) {
    return new MockElement(tag);
  }
  querySelector(selector) {
    if (selector.startsWith('#')) {
      return this._byId[selector.slice(1)] || null;
    }
    return this.body.querySelector(selector);
  }
  /** Registers an element so document.querySelector('#id') finds it. */
  registerId(id, el) {
    el.setAttribute('id', id);
    this._byId[id] = el;
    return el;
  }
}

/** Installs a MockDocument as the global `document` and returns it. */
export function installMockDocument() {
  const doc = new MockDocument();
  globalThis.document = doc;
  return doc;
}

/** Removes the global `document` installed by installMockDocument(). */
export function uninstallMockDocument() {
  delete globalThis.document;
}
