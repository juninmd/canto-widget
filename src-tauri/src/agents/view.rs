//! What the webview gets to see.
use std::path::Path;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use super::live::{Live, State};
use super::note::Meter;
use super::{Account, Accounts, Tool};

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct SessionView {
    pub account: String,
    pub project: String,
    pub state: State,
    pub at: i64,
    /// Whether the pill grows to say it.
    pub news: bool,
}

/// One account for the screen: neither the key nor the whole address goes along.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct AccountView {
    pub id: String,
    pub tool: Tool,
    pub tool_name: &'static str,
    pub name: String,
    /// Folder of the settings, or the server of a LiteLLM.
    pub place: String,
    pub on: bool,
    pub meters: Vec<Meter>,
    pub error: String,
    /// Claude Code already had a status line of the person's own, which is where the usage would come from. Only `cmd`
    /// fills it in: it takes reading the tool's file, too much for a pill that asks every two seconds.
    pub own_status_line: bool,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize)]
pub struct View {
    pub accounts: Vec<AccountView>,
    pub sessions: Vec<SessionView>,
}

impl AccountView {
    pub fn new(a: &Account, meters: Vec<Meter>, error: String) -> Self {
        let place = if a.tool == Tool::Litellm {
            crate::reads::host_of(&a.url).unwrap_or_default()
        } else {
            from_home(&a.folder, dirs::home_dir().as_deref())
        };
        Self {
            id: a.id.clone(),
            tool: a.tool,
            tool_name: a.tool.name(),
            name: a.name.clone(),
            place,
            on: a.on,
            own_status_line: false,
            meters,
            error,
        }
    }
}

/// The way people write it, and without the user's name on the screen.
fn from_home(folder: &Path, home: Option<&Path>) -> String {
    match home.and_then(|h| folder.strip_prefix(h).ok()) {
        Some(rest) => Path::new("~").join(rest).to_string_lossy().into_owned(),
        None => folder.to_string_lossy().into_owned(),
    }
}

/// For the pill: only the accounts whose switch is on.
pub fn pill(app: &AppHandle) -> Option<View> {
    let mut list = app.state::<Accounts>().list();
    list.retain(|a| a.on);
    (!list.is_empty()).then(|| app.state::<Live>().view(&list, crate::model::now_ms()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_folder_inside_home_is_shown_without_the_name_of_the_person() {
        let home = Path::new("/home/ana");
        let shown = from_home(&home.join(".claude"), Some(home));
        assert!(shown.starts_with('~') && shown.ends_with(".claude") && !shown.contains("ana"), "{shown}");
        assert_eq!(from_home(Path::new("/srv/claude"), Some(home)), "/srv/claude");
    }
}
