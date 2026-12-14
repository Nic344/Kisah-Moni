/* ============================================================
   ROUTER — satu tumpukan layar, transisi masuk/keluar.
   Padanan: go_router + route guard child/parent di plan Android.
   ============================================================ */

const routes = new Map();
let stack = [];
let host = null;
let guard = null;

export function init(el) {
  host = el;
}

export function register(name, render) {
  routes.set(name, render);
}

/* Guard mengembalikan tujuan pengganti beserta parameternya. */
export function setGuard(fn) {
  guard = typeof fn === 'function' ? fn : null;
}

function resolve(entry) {
  if (!guard) return entry;
  return guard(entry) || entry;
}

function mount(entry, dir) {
  const render = routes.get(entry.name);
  if (!render) {
    console.error('Rute tidak ditemukan:', entry.name);
    return;
  }

  const prev = host.lastElementChild;
  const node = render(entry.params || {});
  node.classList.add(dir === 'back' ? 'screen--back' : 'screen--enter');
  host.appendChild(node);

  if (prev) {
    prev.inert = true;
    prev.style.pointerEvents = 'none';
    setTimeout(() => prev.remove(), 260);
  }
  node.addEventListener('animationend', () => {
    node.classList.remove('screen--enter', 'screen--back');
  }, { once: true });
}

export function go(name, params = {}) {
  stack.push(resolve({ name, params }));
  mount(stack[stack.length - 1], 'in');
}

export function replace(name, params = {}) {
  if (stack.length) stack.pop();
  go(name, params);
}

export function reset(name, params = {}) {
  stack = [resolve({ name, params })];
  host.innerHTML = '';
  mount(stack[stack.length - 1], 'in');
}

export function back() {
  if (stack.length <= 1) return;
  stack.pop();
  stack[stack.length - 1] = resolve(stack[stack.length - 1]);
  mount(stack[stack.length - 1], 'back');
}

export function current() {
  return stack[stack.length - 1] || null;
}

export function depth() {
  return stack.length;
}
