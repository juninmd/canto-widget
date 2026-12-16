(() => { if (sessionStorage.getItem("e2e.tasks")) return; const d = new Date(); const p = (n) => String(n).padStart(2, "0");
const day = d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); const now = Date.now();
const titles = ["Revisar o relatório de testes", "Responder o time de design", "Preparar a demo de sexta"];
sessionStorage.setItem("e2e.tasks", JSON.stringify(titles.map((title, i) => ({ id: "t" + i, title, done: i === 0, day, created_at: now, updated_at: now })))); })();
((o) => {
    localStorage.setItem("canto.onboarding.visto", "1");
    if (o.language !== null && localStorage.getItem("canto.language") === null)
      localStorage.setItem("canto.language", o.language ?? "pt-BR");
    if (o.hiddenTabs)
      localStorage.setItem("canto.hiddenTabs", JSON.stringify(o.hiddenTabs));
    if (o.knownTabs)
      localStorage.setItem("canto.knownTabs", JSON.stringify(o.knownTabs));
    const calls = [], tasks = () => JSON.parse(sessionStorage.getItem("e2e.tasks") ?? "[]"), save = (list) => sessionStorage.setItem("e2e.tasks", JSON.stringify(list)), fixed = {
      vault_status: { exists: !0, unlocked: o.unlocked ?? !0 },
      api_status: o.statuses ?? [],
      notes_search: { total: o.notes?.length ?? 0, items: o.notes ?? [] },
      clip_list: { items: [], max_pinned: 100 },
      agenda_today: [],
      github_status: { connected: !1, login: "", source: "", device_flow: !1 },
      drive_status: { configured: !1, connected: !1, email: "" },
      activity_status: { supported: !0, enabled: !1 },
      autostart_status: !1,
      review_alerts_get: !1,
      fullscreen_hold_get: !1,
      my_pr_alerts_get: { ci: !1, stalled: !1, stalled_hours: 48, mentions: !1, others_prs: !0 },
      models_get: o.models ?? { alerts: !1, models: [], total: 0, fetched_at: 0, next_fetch_at: 0, throttled: !1, error: null },
      market_get: { quotes: [], fetched_at: 0, error: null },
      steam_status: o.steam ?? { configured: !1, steamid: "", has_key: !1, name: "", region: "br", watching: !1 },
      ...o.fixed
    };
    let pending = Array.isArray(fixed.alert_payload) ? [...fixed.alert_payload] : null;
    const resolved = [];
    let callbackId = 1;
    const callbacks = new Map, listeners = new Map, w = window;
    w.__E2E_CALLS__ = calls;
    w.__E2E_EMIT__ = (event) => {
      const id = listeners.get(event);
      if (id !== void 0)
        callbacks.get(id)?.({ event, id, payload: null });
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
    w.__TAURI_INTERNALS__ = {
      metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
      transformCallback: (cb) => {
        callbacks.set(callbackId, cb);
        return callbackId++;
      },
      unregisterCallback() {},
      invoke: async (cmd, args = {}) => {
        calls.push({ cmd, args });
        if (cmd === "alert_close" && pending) {
          const gone = pending.find((e) => e.id === args.id);
          pending = pending.filter((e) => e.id !== args.id);
          if (gone)
            resolved.unshift({ item: gone, outcome: String(args.outcome ?? "closed"), at: Date.now() });
          return null;
        }
        if (cmd === "alert_snooze" && pending) {
          const gone = pending.find((e) => e.id === args.id);
          pending = pending.filter((e) => e.id !== args.id);
          if (gone)
            resolved.unshift({ item: gone, outcome: "snoozed", at: Date.now() });
          return null;
        }
        if (cmd === "alert_close_all" && pending) {
          for (const gone of pending)
            resolved.unshift({ item: gone, outcome: String(args.outcome ?? "closed"), at: Date.now() });
          pending = [];
          return null;
        }
        if ((cmd === "alert_payload" || cmd === "alert_settle") && pending)
          return pending;
        if (cmd === "alert_log")
          return resolved;
        if (cmd in fixed)
          return fixed[cmd];
        if (cmd === "gtasks_list" || cmd === "gmail_summary")
          return Promise.reject("entre com o Google para ver a agenda");
        if (cmd === "note_image_get")
          return o.images?.[String(args.id)] ?? Promise.reject("imagem indispon\xEDvel");
        if (cmd === "note_image_save")
          return "e2e0";
        if (cmd === "tasks_for_day")
          return tasks().filter((t) => t.day === args.day);
        if (cmd === "task_add") {
          const now = Date.now(), task = { id: `t${now}`, title: String(args.title), done: !1, day: String(args.day), created_at: now, updated_at: now };
          save([...tasks(), task]);
          return task;
        }
        if (cmd === "plugin:event|listen") {
          listeners.set(String(args.event), Number(args.handler));
          return callbackId;
        }
        if (cmd.startsWith("plugin:"))
          return null;
        if (/(_list|_search|_reminders|agenda)$/.test(cmd))
          return [];
        return null;
      }
    };
  })({"fixed":{"plugin:window|is_visible":true},"notes":[{"id":"n1","title":"Ideias para a retro","body":"Falar do que funcionou no último ciclo.","tags":["time"],"created_at":1700000000000,"updated_at":1700000000000}]});
