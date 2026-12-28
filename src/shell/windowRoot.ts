import type { ComponentType } from "react";

export type WindowKind = "alert" | "capture" | "clips" | "strip" | "widget" | "main";

/** The pop-up and capture windows load the same bundle with `?alert` / `?capture` / `?clips` / `?strip` (see `tauri.conf.json`); each widget with `?widget=<id>`. */
export function windowKind(search: string): WindowKind {
  const params = new URLSearchParams(search);
  return params.has("alert") ? "alert" : params.has("capture") ? "capture" : params.has("clips") ? "clips" : params.has("strip") ? "strip" : params.has("widget") ? "widget" : "main";
}

// Each window fetches and parses only its own tree: the pop-up that rings for a meeting skips the whole widget.
const loaders: Record<WindowKind, () => Promise<{ default: ComponentType }>> = {
  alert: () => import("../AlertWindow"),
  capture: () => import("../CaptureWindow"),
  clips: () => import("../ClipsWindow"),
  strip: () => import("../StripWindow"),
  widget: () => import("../WidgetWindow"),
  main: () => import("../App"),
};

export async function loadWindowRoot(kind: WindowKind): Promise<ComponentType> {
  return (await loaders[kind]()).default;
}
