import { IS_MOBILE } from "../../lib/platform";
import { catalogMessages } from "../../i18n";

export type GroupId = "appearance" | "notifications" | "privacy" | "data" | "app";

export type SectionId =
  | "skin" | "density" | "language" | "tabs" | "profiles"
  | "reminders" | "birthday" | "digest" | "dnd" | "focusRules" | "fullscreen" | "reviewAlerts" | "myPrAlerts" | "alertDisplay" | "alertPlace"
  | "activity" | "focus" | "security"
  | "google" | "calendars" | "clipboard" | "backup" | "sync"
  | "mcp" | "window" | "sidebar" | "strip" | "barAgenda" | "autostart" | "shortcuts" | "update";

type Group = { id: GroupId; sections: SectionId[]; sensitive: SectionId[] };

/** Window, tray, global shortcut, focused-app and updater settings; the phone has no such thing (the store updates the app). */
export const DESKTOP_ONLY_SECTIONS: readonly SectionId[] = ["fullscreen", "alertPlace", "activity", "mcp", "window", "sidebar", "strip", "barAgenda", "autostart", "shortcuts", "update", "sync"];

/** What a phone keeps of each group; a group left with nothing goes away. */
export function forPlatform(groups: Group[], mobile: boolean): Group[] {
  if (!mobile) return groups;
  const keep = (list: SectionId[]) => list.filter((s) => !DESKTOP_ONLY_SECTIONS.includes(s));
  return groups.map((g) => ({ ...g, sections: keep(g.sections), sensitive: keep(g.sensitive) })).filter((g) => g.sections.length + g.sensitive.length > 0);
}

/** Password, backup and sync sit apart in each group, under "Zona sensível". */
const DESKTOP_GROUPS: Group[] = [
  { id: "appearance", sections: ["profiles", "skin", "density", "language", "tabs"], sensitive: [] },
  { id: "notifications", sections: ["reminders", "birthday", "digest", "dnd", "focusRules", "fullscreen", "reviewAlerts", "myPrAlerts", "alertDisplay", "alertPlace"], sensitive: [] },
  { id: "privacy", sections: ["activity", "focus"], sensitive: ["security"] },
  { id: "data", sections: ["google", "calendars", "clipboard"], sensitive: ["backup", "sync"] },
  { id: "app", sections: ["mcp", "window", "sidebar", "strip", "barAgenda", "autostart", "shortcuts", "update"], sensitive: [] },
];

export const GROUPS = forPlatform(DESKTOP_GROUPS, IS_MOBILE);

/** Search terms in both languages, so "tema" and "theme" find the same setting whatever the UI language. */
const KEYWORDS: Record<SectionId, string> = {
  skin: "tema skin cor cores aparência escuro claro grafite dracula glass aurora theme color appearance dark light",
  density: "densidade compacto espaçamento tamanho density compact spacing size",
  language: "idioma língua português inglês language english",
  tabs: "abas esconder ocultar tabs hide layout vertical horizontal lateral barra dock fixar pin",
  profiles: "perfil perfis trabalho casa foco wi-fi wifi rede trocar profile profiles work home network switch",
  reminders: "lembrete lembretes antecedência reminders lead",
  birthday: "aniversário aniversários aniversariante véspera parabéns contatos avisos birthday birthdays eve contacts alerts",
  digest: "resumo do dia manhã bom dia reuniões tarefas revisões menções digest summary morning",
  dnd: "não perturbe silêncio silenciar foco do not disturb silence mute",
  focusRules: "modo foco horário agenda reunião silenciar automático resumo focus mode schedule meeting silence automatic summary",
  fullscreen: "tela cheia jogo jogos segurar avisos fullscreen game hold",
  reviewAlerts: "revisão review pull request pr github avisos alertas alerts",
  myPrAlerts: "meus prs pr mr ci falha parado menção github gitlab avisos alertas alerts mentions stalled aprovado aprovação merge conflito comentário atribuído resposta time times approved conflict assigned replies team",
  alertDisplay: "aparência avisos pop-up cartão por pr pilha limite bandeja horizontal vertical fechar sozinho automático tempo auto close alert appearance card stack tray layout timer",
  alertPlace: "lado posição monitor tela esquerda direita onde aparece aviso pop-up canto side position monitor screen left right where alert corner",
  activity: "atividade apps aplicativos histórico limpar activity history clear",
  focus: "foco estimativa tempo cronômetro pomodoro pausa pausas ciclo ciclos bloco focus estimate timer break cycle",
  security: "segurança senha mestra bloqueio automático biometria hello touch id security password lock biometric",
  google: "google agenda calendário conta calendar account",
  calendars: "outros calendários calendário ics ical webcal outlook feriados plantão assinar endereço link other calendars subscribe address holidays on-call",
  clipboard: "clipboard área de transferência histórico copiado fixados fixar limite máximo pinned limit history copied",
  backup: "backup exportar importar cópia export import",
  sync: "sincronizar sincronização pasta nuvem sync folder cloud",
  mcp: "mcp servidor agente agentes claude code codex opencode cursor gemini copilot windsurf token ia ai integração integration server",
  window: "janela sempre no topo posição window top position",
  strip: "mini-dashboard mini painel pílula barra borda cpu clima evento próximo topo base mini dashboard pill edge weather event top bottom gpu disco rede bateria tarefas mercado relógio endpoints opacidade ordem disk network battery tasks market clock opacity order",
  sidebar: "barra lateral esconde sozinha auto-hide esquerda direita lado monitor tela sidebar left right edge screen",
  barAgenda: "próxima agenda reunião evento barra de tarefas menu bar bandeja tray taskbar next event meeting calendar linux mac windows",
  autostart: "iniciar início automático ligar computador bandeja startup autostart tray",
  shortcuts: "atalhos teclado tecla shortcuts keyboard keys",
  update: "atualização atualizar versão update version",
};

const GROUP_KEYWORDS: Record<GroupId, string> = {
  appearance: "aparência appearance",
  notifications: "notificações avisos notifications alerts",
  privacy: "privacidade segurança privacy security",
  data: "dados contas data accounts",
  app: "aplicativo app",
};

/** Catalog families whose translated labels describe each section, so search follows the active language. */
const SECTION_PREFIXES: Record<SectionId, readonly string[]> = {
  skin: ["theme."],
  density: ["settings.density."],
  language: ["settings.language."],
  tabs: ["settings.tabs."],
  profiles: ["profiles."],
  reminders: ["settings.reminders."],
  birthday: ["settings.birthday."],
  digest: ["settings.digest."],
  dnd: ["settings.dnd."],
  focusRules: ["settings.focusRules."],
  fullscreen: ["settings.fullscreenHold."],
  reviewAlerts: ["settings.reviewAlerts."],
  myPrAlerts: ["settings.myPrAlerts."],
  alertDisplay: ["settings.alertDisplay."],
  alertPlace: ["settings.alertPlace."],
  activity: ["activity.settings"],
  focus: ["focus.settings"],
  security: ["settings.security.", "settings.password."],
  google: ["google."],
  calendars: ["calendars."],
  clipboard: ["clipui."],
  backup: ["settings.backup."],
  sync: ["settings.sync."],
  mcp: ["settings.mcp."],
  window: ["settings.window."],
  sidebar: ["settings.sidebar."],
  strip: ["settings.strip."],
  barAgenda: ["settings.barAgenda."],
  autostart: ["settings.autostart."],
  shortcuts: ["settings.shortcuts."],
  update: ["update."],
};

const SECTIONS = Object.keys(KEYWORDS) as SectionId[];

const fold = (s: string) =>
  s
    .normalize("NFKC")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

type Messages = Partial<Record<string, string>>;
const indexCache = new WeakMap<object, Map<SectionId, string>>();

/** Folds the fallback keywords with every translated label of that section from the active catalog. */
function sectionIndex(messages: Messages): Map<SectionId, string> {
  const cached = indexCache.get(messages);
  if (cached) return cached;
  const entries = Object.entries(messages).filter((entry): entry is [string, string] => typeof entry[1] === "string");
  const index = new Map<SectionId, string>();
  for (const section of SECTIONS) {
    const prefixes = SECTION_PREFIXES[section];
    const localized = entries.filter(([key]) => prefixes.some((prefix) => key.startsWith(prefix))).map(([, text]) => text);
    index.set(section, fold([KEYWORDS[section], ...localized].join(" ")));
  }
  indexCache.set(messages, index);
  return index;
}

function groupIndex(group: GroupId, messages: Messages): string {
  return fold(`${GROUP_KEYWORDS[group]} ${messages[`settings.group.${group}`] ?? ""}`);
}

/** Every word typed must show up in the section's terms (or its group's), accents and case aside. */
export function sectionMatches(section: SectionId, group: GroupId, query: string, messages: Messages = catalogMessages()): boolean {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const haystack = `${sectionIndex(messages).get(section) ?? fold(KEYWORDS[section])} ${groupIndex(group, messages)}`;
  return words.every((w) => haystack.includes(w));
}

const KEY = "canto.settingsGroups";
const FIRST_OPEN: GroupId[] = ["appearance"];

/** Nothing saved (or corrupt) means only the first group open; unknown ids are dropped. */
export function parseOpenGroups(raw: string | null): GroupId[] {
  if (raw === null) return FIRST_OPEN;
  try {
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? GROUPS.map((g) => g.id).filter((id) => list.includes(id)) : FIRST_OPEN;
  } catch {
    return FIRST_OPEN;
  }
}

export function loadOpenGroups(): GroupId[] {
  try {
    return parseOpenGroups(localStorage.getItem(KEY));
  } catch {
    return FIRST_OPEN;
  }
}

export function saveOpenGroups(open: GroupId[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(open));
  } catch {
    /* private window or blocked storage: the groups just reset next time */
  }
}
