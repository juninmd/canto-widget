import { invoke } from "@tauri-apps/api/core";

/** `latest` is the newest published version, even when it is not newer than `current`. */
export type UpdateInfo = { current: string; latest: string; available: boolean; notes: string; date: string | null };
export type UpdateProgress = { downloaded: number; total: number | null };
export type UpdateFailureKind =
  | "certificate"
  | "dns"
  | "proxy"
  | "timeout"
  | "refused"
  | "connection"
  | "signature"
  | "notFound"
  | "upToDate"
  | "other";
/** `detail` is the technical text from the backend, without the request URL. */
export type UpdateFailure = { kind: UpdateFailureKind; detail: string };
export const UPDATE_PROGRESS_EVENT = "canto://update-progress";

export const updateApi = {
  /** `insecure` skips the TLS certificate check for this one attempt; rejects with an `UpdateFailure`. */
  updateCheck: (insecure = false) => invoke<UpdateInfo>("update_check", { insecure }),
  /** Verifies the signature, installs and restarts the app; only resolves if something fails first. */
  updateInstall: (insecure = false) => invoke<void>("update_install", { insecure }),
};
