//! Commands of what only the desktop has: the mini-dashboard, the widgets, the sounds of the alert pop-up, and a copy
//! opened or dragged out.
use tauri::ipc::Invoke;
use tauri::Wry;

/// Sends these windows' commands to their own list, and the rest to `main`.
pub fn route(main: impl Fn(Invoke<Wry>) -> bool + Send + Sync + 'static) -> impl Fn(Invoke<Wry>) -> bool {
    #[cfg(desktop)]
    let own: Box<dyn Fn(Invoke<Wry>) -> bool + Send + Sync> = Box::new(tauri::generate_handler![
        crate::strip::cmd::strip_config_get,
        crate::strip::cmd::strip_config_set,
        crate::strip::cmd::strip_snapshot,
        crate::strip::cmd::strip_resize,
        crate::strip::cmd::strip_join,
        crate::strip::cmd::strip_monitors,
        crate::strip::cmd::strip_focus,
        crate::strip::cmd::strip_drag,
        crate::strip::music::strip_music,
        crate::widgets::cmd::widgets_get,
        crate::widgets::cmd::widgets_set,
        crate::widgets::cmd::widget_set,
        crate::widgets::cmd::widgets_feed,
        crate::widgets::cmd::widgets_peek,
        crate::widgets::cmd::widget_resize,
        crate::widgets::cmd::widget_drag,
        crate::widgets::cmd::widget_nudge,
        crate::widgets::cmd::widget_focus,
        crate::clipboard::fresh::clip_fresh_open,
        crate::clipboard::drag_out::clip_drag,
        crate::alerts::sound::alert_sound_list,
        crate::alerts::sound::alert_sound_add,
        crate::alerts::sound::alert_sound_read,
        crate::alerts::sound::alert_sound_remove,
    ]);
    move |invoke| {
        #[cfg(desktop)]
        if is_own(invoke.message.command()) {
            return own(invoke);
        }
        main(invoke)
    }
}

/// By prefix: a list can't be asked whether it holds a command without giving the call away.
#[cfg(desktop)]
fn is_own(command: &str) -> bool {
    ["strip_", "widget_", "widgets_", "alert_sound_", "clip_fresh_", "clip_drag"].iter().any(|p| command.starts_with(p))
}
