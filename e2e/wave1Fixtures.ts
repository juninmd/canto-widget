/** Fictitious responses shared by the Wave 1 audit and feature E2E specs. */
const now = Date.now();

export const GOOGLE_FIXED = {
  gmail_summary: {
    unread: 27,
    important: [
      {
        id: "m1",
        from: "Marina Lopes",
        subject: "Contrato revisado",
        snippet: "Consegue assinar?",
        date: now,
        link: "https://mail.google.com/mail/u/0/#inbox/t1",
        unread: true,
        starred: false,
      },
    ],
  },
  gmail_alerts_get: { on: false, codes: false },
  gtasks_list: [{ id: "g1", title: "Renovar seguro do carro", due: "", notes: "" }],
  contacts_list: {
    total: 2,
    items: [
      {
        id: "c1",
        name: "Marina Lopes",
        emails: ["marina@exemplo.com"],
        phones: ["+55 11 90000-0000"],
        org: "Vértice",
        title: "Diretora",
        starred: true,
        link: "https://contacts.google.com/person/c1",
        nickname: "Mari",
        department: "Vendas",
        birthday: { day: new Date().getDate(), month: new Date().getMonth() + 1, year: null },
        addresses: ["Rua A, 10, São Paulo"],
        urls: [],
        relations: [],
        note: "",
      },
      {
        id: "c2",
        name: "Rafael Prado",
        emails: ["rafael@exemplo.com"],
        phones: [],
        org: "Vértice",
        title: "",
        starred: false,
        link: "",
        nickname: "",
        department: "",
        birthday: null,
        addresses: [],
        urls: [],
        relations: [],
        note: "",
      },
    ],
  },
  gdrive_list: {
    files: [
      {
        id: "d1",
        name: "Roadmap Q4 2026",
        kind: "doc",
        link: "https://docs.google.com/document/d/d1/edit",
        modified: new Date(now).toISOString(),
        starred: true,
        editor: "",
        folder: "",
        size: 0,
      },
    ],
    next: "",
  },
  gdrive_quota: { used: 1_073_741_824, limit: 16_106_127_360 },
};

const ORIGIN = { name: "Rua das Acácias, 120", detail: "Aurora", lat: -23.5, lon: -46.6 };
const TRIP = { id: "t1", name: "Trabalho", icon: "work", to: { name: "Av. Central, 900", detail: "", lat: -23.49, lon: -46.59 } };
export const MAP_FIXED = {
  traffic_get: {
    status: { has_key: true, origin: ORIGIN, trips: [TRIP], leave: { on: false, buffer_min: 10 } },
    suggested: null,
    reading: {
      slowdown: 22,
      incidents: [{ kind: "accident", text: "Acidente", road: "Av. Central", delay_s: 420, km: 0.8, lat: -23.497, lon: -46.6, magnitude: 3 }],
      routes: [{ trip: "t1", minutes: 18, free_minutes: 14, km: 5.2, points: [[-23.5, -46.6], [-23.49, -46.59]], error: null }],
    },
    fetched_at: now,
    history: [],
    error: null,
  },
  traffic_map: { zoom: 14, tiles: [], source: "tomtom" },
  traffic_departures: [18, 17, 14].map((minutes, i) => ({ at: now + i * 900_000, minutes })),
};

const GB = 1024 ** 3;
export const SYSTEM_FIXED = {
  system_get: {
    at: 0,
    uptime_secs: 3 * 86400 + 4 * 3600,
    cpu: { usage: 54, brand: "Processador Exemplo 8 núcleos", cores: 16, freq_mhz: 4200, temp_c: 67 },
    gpus: [{ name: "Placa de Vídeo Exemplo", usage: 34, mem_used: 3 * GB, mem_total: 8 * GB }],
    memory: { used: 57.6 * GB, total: 64 * GB, swap_used: 0, swap_total: 0 },
    disks: [
      { name: "Sistema", mount: "C:\\", fs: "NTFS", total: 512 * GB, available: 66 * GB, system: true, removable: false, ssd: true },
      { name: "Dados", mount: "D:\\", fs: "NTFS", total: 2048 * GB, available: 900 * GB, system: false, removable: false, ssd: false },
    ],
    disk_io: { down_bps: 555 * 1024, up_bps: 3.22 * 1024 * 1024, down_total: 6 * GB, up_total: 12 * GB },
    network: { down_bps: 7.96 * 1024, up_bps: 4.62 * 1024, down_total: 40 * GB, up_total: 3 * GB },
    interface: "Wi-Fi",
    battery: { percent: 90, state: "paused", rate_w: 41, temp_c: 37, health: 84.1, cycles: 248, voltage_v: 11.08, full_wh: 58, design_wh: 69, minutes: null },
    apps: [
      { name: "Navegador", count: 61, cpu: 12.4, memory: 13.8 * GB },
      { name: "Editor de código", count: 30, cpu: 30.2, memory: 5 * GB },
    ],
    history: { cpu: [40, 50, 54], memory: [88, 89, 90], cpu_temp: [65, 66, 67], net_down: [1, 2, 3], net_up: [1, 1, 1], disk_read: [1], disk_write: [1] },
  },
  system_alerts_get: [],
};

const MB = 1024 ** 2;
export const DEV_FIXED = {
  dev_docker_get: {
    running: true,
    version: "27.0.0",
    containers: [
      {
        id: "id-web",
        name: "web",
        image: "web:latest",
        state: "running",
        status: "Up 2 minutes",
        health: "ok",
        ports: [3000],
        project: "loja",
        cpu: 2.4,
        mem: 64 * MB,
      },
    ],
    images: [
      { id: "i1", name: "loja/api:dev", size: 200 * MB, age: "2 h", used: true },
      { id: "i2", name: "node:18", size: 900 * MB, age: "3 mo", used: false },
    ],
    volumes: [
      { name: "loja_pgdata", detail: "local", used: true },
      { name: "old_cache", detail: "local", used: false },
    ],
    networks: [{ name: "loja_default", detail: "bridge", used: true }],
  },
  dev_ports_list: [
    { port: 3000, proto: "TCP", addr: "127.0.0.1:3000", pid: 4242, ppid: 1, name: "node", cmd: "node server.js", cwd: "/projeto/loja", mem: 48 * MB, exposed: false },
    { port: 5432, proto: "TCP", addr: "0.0.0.0:5432", pid: 5150, ppid: 1, name: "postgres", cmd: "postgres -D /dados", cwd: "/projeto/loja", mem: 32 * MB, exposed: true },
  ],
  dev_git_get: {
    roots: ["/projeto"],
    depth: 2,
    repos: [{ path: "/projeto/loja", name: "loja", root: "/projeto", branch: "main", dirty: 2, ahead: 1, behind: 0, last: "2 h" }],
    worktrees: [],
  },
  dev_cron_list: {
    platform: "cron",
    available: true,
    can_create: true,
    items: [
      {
        id: "backup",
        name: "Backup do banco",
        expr: "0 2 * * *",
        command: "~/bin/backup-db.sh",
        enabled: true,
        last: "ok",
        next: "",
        raw: "0 2 * * * ~/bin/backup-db.sh # canto: Backup do banco",
      },
    ],
  },
  transcripts_dir: "/exemplo/transcricoes",
  transcripts_list: [
    {
      name: "retro-da-sprint.md",
      modified_at: now - 3_600_000,
      size: 2048,
      preview: "Revisão da sprint com o time fictício de produto.",
    },
  ],
};

/** Every tab id, including the historical `transcripts` alias, so new tabs never auto-hide in E2E. */
export const ALL_TAB_IDS = [
  "tasks", "notes", "clipboard", "agenda", "home", "gmail", "gdrive", "contacts", "github", "gitlab", "status", "models",
  "activity", "weather", "map", "market", "system", "dev", "steam", "reads", "settings", "transcripts",
];
