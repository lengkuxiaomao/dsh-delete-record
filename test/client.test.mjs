// Browser-half tests: run the real lib/client.js with a minimal React hook
// stand-in and a fake host fetch. Covers the 0.3 context-menu entry, modal
// preview, confirmation POST, per-session localStorage cleanup and list pull.
import test from "node:test";
import assert from "node:assert/strict";

let cachedFactory;

async function loadFactory() {
  if (cachedFactory !== void 0) return cachedFactory;
  globalThis.window = {
    location: { origin: "http://127.0.0.1:5000" },
    __ModuleLoader__: {
      load({ factory }) {
        cachedFactory = factory;
      }
    }
  };
  await import("../lib/client.js");
  return cachedFactory;
}

function makeStorage(entries) {
  const map = new Map(entries);
  return {
    map,
    localStorage: {
      get length() { return map.size; },
      key(index) { return [...map.keys()][index] ?? null; },
      getItem(key) { return map.has(key) ? map.get(key) : null; },
      setItem(key, value) { map.set(key, String(value)); },
      removeItem(key) { map.delete(key); }
    }
  };
}

/** Tiny React: createElement + useRef + useEffect + useSyncExternalStore. */
function createReact() {
  let active;
  const schedule = (context) => {
    if (context.scheduled) return;
    context.scheduled = true;
    Promise.resolve().then(() => {
      context.scheduled = false;
      context.render();
    });
  };
  const React = {
    createElement(type, props, ...children) {
      return { type, props: props ?? {}, children };
    },
    useRef(initial) {
      const index = active.cursor++;
      if (!(index in active.values)) active.values[index] = { current: initial };
      return active.values[index];
    },
    useEffect() {
      active.cursor += 1; // dependencies ignored; effects are not exercised here
    },
    useSyncExternalStore(subscribe, getSnapshot) {
      const index = active.cursor++;
      if (!active.subscribed.has(index)) {
        active.subscribed.add(index);
        subscribe(() => schedule(active));
      }
      return getSnapshot();
    }
  };
  const mount = (component) => {
    const context = { values: [], subscribed: new Set(), cursor: 0, scheduled: false, current: undefined };
    context.render = () => {
      active = context;
      context.cursor = 0;
      context.current = component();
    };
    context.render();
    return context;
  };
  return { React, mount };
}

function textOf(node) {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return (node.children ?? []).map(textOf).join("");
}

function findButton(node, label) {
  if (node === null || node === undefined || typeof node === "string" || Array.isArray(node)) {
    if (Array.isArray(node)) {
      for (const child of node) {
        const found = findButton(child, label);
        if (found) return found;
      }
    }
    return undefined;
  }
  if (node.type === "button" && textOf(node).includes(label)) return node;
  for (const child of node.children ?? []) {
    const found = findButton(child, label);
    if (found) return found;
  }
  return undefined;
}

const flush = async () => {
  for (let index = 0; index < 12; index += 1) await new Promise((resolve) => setTimeout(resolve, 0));
};

/** Mount the plugin through a fake DSH 0.3 Client context. */
function makeClient(factory, { fetchImpl, storage, summary, language = "zh" }) {
  Object.defineProperty(globalThis, "navigator", { value: { language }, configurable: true });
  globalThis.localStorage = storage.localStorage;
  globalThis.fetch = fetchImpl;
  const { React, mount } = createReact();
  const require = (name) => {
    if (name === "react") return React;
    throw new Error(`unexpected module: ${name}`);
  };
  const pluginModule = factory(require);
  const state = { refreshed: 0, notifications: [] };
  const sessions = {
    list: { getSnapshot: () => ({ ids: Object.keys(summary), byId: summary }) },
    refresh: async () => { state.refreshed += 1; }
  };
  const locale = {
    register() { return () => {}; },
    bind() {
      return (key, params) => {
        const value = key;
        if (value === "menu.deleteSession") return "删除对话…";
        if (value === "dialog.title") return "永久删除这条对话？";
        if (value === "dialog.desc") return "将永久删除“" + params.title + "”的会话日志和派生缓存，无法恢复。";
        if (value === "dialog.confirm") return "永久删除";
        if (value === "dialog.cancel") return "取消";
        if (value === "dialog.checking") return "正在检查关联子会话…";
        if (value === "dialog.deleting") return "正在删除…";
        if (value === "dialog.close") return "关闭";
        if (value === "dialog.cascade") return `将同时删除 ${params.count} 个 Agent 子会话（其中 ${params.running} 个正在运行）。`;
        if (value === "dialog.cascadeNoRunning") return `将同时删除 ${params.count} 个 Agent 子会话。`;
        if (value === "dialog.forksKept") return `另有 ${params.count} 个普通 fork 子会话会保留。`;
        if (value === "toast.deleted") return "对话已永久删除";
        if (value === "toast.alreadyGone") return "这条对话已不存在，已刷新列表。";
        if (value === "error.network") return `请求失败：${params.message}`;
        if (value === "error.listFailed") return "无法读取会话列表，已取消删除（请重试）。";
        return value;
      };
    }
  };
  let menuContribution;
  const overlay = {};
  const contextMenus = {
    register(contribution) { menuContribution = contribution; return () => {}; },
    notify(text, success) { state.notifications.push({ text, success }); }
  };
  const slots = {
    inject(name, run) { run(); },
    register(config, component) { overlay[config.name] = { config, component }; return () => {}; }
  };
  const ctx = {
    locale,
    contextMenus,
    slots,
    sessions,
    effect(fn) { const dispose = fn(); if (typeof dispose === "function") ctx.disposers.push(dispose); },
    disposers: []
  };
  pluginModule.apply(ctx);
  const dialog = overlay["shell.overlay"];
  assert.ok(dialog, "overlay dialog registered");
  const menu = menuContribution.resolve({ sessionId: "session-1" });
  assert.equal(menu.length, 1);
  assert.equal(menu[0].label, "删除对话…");
  const mounted = mount(dialog.component);
  return { menu, mounted, state, resolve: (id) => menuContribution.resolve({ sessionId: id }), text: () => textOf(mounted.current) };
}

function makeFetch({ preview, deletion }) {
  const calls = [];
  const impl = async (url, options = {}) => {
    const method = options.method ?? "GET";
    calls.push({ url, method, body: options.body, credentials: options.credentials });
    const body = method === "GET" ? preview : deletion;
    return { ok: true, status: 200, json: async () => body };
  };
  return { calls, impl };
}

test("context menu is present for the current main-view session and for an ordinary row, but not for a blank row", async () => {
  const factory = await loadFactory();
  const storage = makeStorage([]);
  const { impl } = makeFetch({ preview: { ok: true, exists: true }, deletion: { ok: true } });
  const { menu, resolve } = makeClient(factory, {
    fetchImpl: impl,
    storage,
    summary: {
      "session-1": { id: "session-1", displayTitle: "测试对话", running: false, blank: false, retainedBy: { mainView: 0 } },
      "current": { id: "current", displayTitle: "当前", running: true, blank: false, retainedBy: { mainView: 1 } },
      "blank": { id: "blank", displayTitle: "新对话", running: false, blank: true, retainedBy: { mainView: 0 } }
    }
  });
  assert.equal(menu.length, 1);
  assert.equal(resolve("current").length, 1, "the conversation in the main view can be deleted");
  assert.deepEqual(resolve("blank"), [], "a blank placeholder has no delete entry");
});

test("preview fills the confirmation and confirming deletes, clears session state and refreshes", async () => {
  const factory = await loadFactory();
  const storage = makeStorage([
    ["dsh.conversation.session-session-1", "{}"],
    ["dsh.conversation.session-child-1", "{}"],
    ["dsh.workspace.view.v5", '{"pinned":["session-1"]}'],
    ["dsh.sessions.current", "session-1"]
  ]);
  const { calls, impl } = makeFetch({
    preview: { ok: true, exists: true, subagentChildren: 2, runningChildren: 1, forkChildren: 2 },
    deletion: { ok: true, deleted: ["session-1", "child-1"], cascade: 1, forks: [] }
  });
  const harness = makeClient(factory, {
    fetchImpl: impl,
    storage,
    summary: { "session-1": { id: "session-1", displayTitle: "测试对话", running: false, blank: false, retainedBy: { mainView: 0 } } }
  });
  assert.equal(harness.text(), "");
  harness.menu[0].run();
  await flush();

  assert.equal(calls[0].method, "GET");
  assert.match(calls[0].url, /\/api\/session-delete\?sessionId=session-1$/);
  assert.equal(calls[0].credentials, "same-origin");
  assert.match(harness.text(), /将同时删除 2 个 Agent 子会话（其中 1 个正在运行）/);
  assert.match(harness.text(), /另有 2 个普通 fork 子会话会保留/);

  const remove = findButton(harness.mounted.current, "永久删除");
  assert.ok(remove, "confirm button rendered");
  await remove.props.onClick();
  await flush();

  assert.equal(calls[1].method, "POST");
  assert.equal(calls[1].credentials, "same-origin");
  assert.deepEqual(JSON.parse(calls[1].body), { sessionId: "session-1" });
  assert.equal(storage.map.has("dsh.conversation.session-session-1"), false);
  assert.equal(storage.map.has("dsh.conversation.session-child-1"), false);
  assert.equal(storage.map.get("dsh.workspace.view.v5"), '{"pinned":["session-1"]}', "global preferences stay");
  assert.equal(storage.map.has("dsh.sessions.current"), false);
  assert.equal(harness.state.refreshed, 1);
  assert.equal(harness.state.notifications.at(-1)?.text, "对话已永久删除");
  assert.equal(harness.mounted.current, null, "modal closes after success");
});

test("a preview failure falls back to a plain confirmation instead of blocking the delete", async () => {
  const factory = await loadFactory();
  const storage = makeStorage([]);
  const calls = [];
  const impl = async (url, options = {}) => {
    calls.push({ url, method: options.method ?? "GET" });
    if ((options.method ?? "GET") === "GET") throw new Error("route unavailable");
    return { ok: true, status: 200, json: async () => ({ ok: false, reason: "list-failed" }) };
  };
  const harness = makeClient(factory, {
    fetchImpl: impl,
    storage,
    summary: { "session-1": { id: "session-1", displayTitle: "测试对话", running: false, blank: false, retainedBy: { mainView: 0 } } }
  });
  harness.menu[0].run();
  await flush();
  assert.match(harness.text(), /永久删除这条对话/);
  assert.doesNotMatch(harness.text(), /Agent 子会话/);
  const remove = findButton(harness.mounted.current, "永久删除");
  await remove.props.onClick();
  await flush();
  assert.equal(calls[1].method, "POST");
  assert.match(harness.text(), /无法读取会话列表/);
});
