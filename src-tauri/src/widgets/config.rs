//! What the user chose for each widget: its subject, what it shows, where it sits. Plain preferences, never sealed.
use std::collections::HashSet;

use serde::{Deserialize, Serialize};

/// Every item a widget can show; the page draws them, Rust only refuses what it doesn't know.
pub const ITEMS: [&str; 28] = [
    "event", "agenda", "focus", "tasks", "reviews", "prs", "main", "health", "sessions", "usage", "cpu", "memory",
    "gpu", "temp", "network", "disk", "battery", "ports", "docker", "git", "gmail", "mentions", "notices", "weather",
    "hours", "market", "music", "clips",
];
/// Items that need nothing from Rust.
const PAGE_ONLY: [&str; 3] = ["clock", "capture", "traffic"];
pub const CONTEXTS: [&str; 10] = ["day", "code", "agents", "pc", "dev", "inbox", "outside", "music", "jot", "blank"];

/// Each widget is a window of its own; past this the screen and the memory both suffer.
pub const MAX_WIDGETS: usize = 12;
pub const MAX_ARRANGEMENTS: usize = 12;
const NAME_CHARS: usize = 24;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Format {
    Pill,
    #[default]
    Card,
}

const fn yes() -> bool {
    true
}

const fn full() -> u8 {
    100
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Widget {
    /// Part of the window's label, so only `[a-z0-9]`.
    pub id: String,
    pub context: String,
    /// Empty means the context's own name, in the language of the interface.
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub items: Vec<String>,
    #[serde(default)]
    pub format: Format,
    /// Label from `strip::place::monitor_names`; empty or unplugged falls back to the widget's own monitor.
    #[serde(default)]
    pub monitor: Option<String>,
    /// Share (0 to 1) of the room left around the widget, so it never leaves the screen whatever its size.
    #[serde(default)]
    pub x: f64,
    #[serde(default)]
    pub y: f64,
    /// Above the other windows; off keeps it on the desktop, behind them.
    #[serde(default = "yes")]
    pub top: bool,
    #[serde(default = "full")]
    pub scale: u8,
    #[serde(default = "full")]
    pub opacity: u8,
    #[serde(default)]
    pub locked: bool,
    /// A pill opens on hover; off means only a click opens it.
    #[serde(default = "yes")]
    pub hover: bool,
    #[serde(default = "yes")]
    pub hide_fullscreen: bool,
    #[serde(default = "yes")]
    pub on: bool,
}

/// A set of widgets with a name ("Trabalho", "Reunião"); one is in use at a time.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Arrangement {
    pub id: String,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub widgets: Vec<Widget>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WidgetsConfig {
    pub current: String,
    pub arrangements: Vec<Arrangement>,
}

impl Default for WidgetsConfig {
    fn default() -> Self {
        let first = Arrangement { id: "main".into(), name: String::new(), widgets: Vec::new() };
        Self { current: first.id.clone(), arrangements: vec![first] }
    }
}

pub fn valid_id(id: &str) -> bool {
    (1..=16).contains(&id.len()) && id.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit())
}

fn known(items: Vec<String>) -> Vec<String> {
    let mut seen = HashSet::new();
    items
        .into_iter()
        .filter(|i| ITEMS.contains(&i.as_str()) || PAGE_ONLY.contains(&i.as_str()))
        .filter(|i| seen.insert(i.clone()))
        .collect()
}

pub fn fraction(v: f64) -> f64 {
    if v.is_finite() {
        v.clamp(0.0, 1.0)
    } else {
        0.0
    }
}

fn name(text: &str) -> String {
    crate::plain_text::one_line(text, NAME_CHARS)
}

impl Widget {
    fn sanitized(mut self) -> Self {
        self.name = name(&self.name);
        self.items = known(self.items);
        self.monitor = self.monitor.filter(|m| !m.trim().is_empty()).map(|m| m.chars().take(120).collect());
        (self.x, self.y) = (fraction(self.x), fraction(self.y));
        self.scale = self.scale.clamp(80, 140);
        self.opacity = self.opacity.clamp(40, 100);
        self
    }
}

impl WidgetsConfig {
    /// What the webview sends, or an edited file holds, is cleaned before it is saved or used.
    pub fn sanitized(mut self) -> Self {
        let mut ids = HashSet::new();
        self.arrangements.retain(|a| valid_id(&a.id) && ids.insert(a.id.clone()));
        self.arrangements.truncate(MAX_ARRANGEMENTS);
        for a in &mut self.arrangements {
            a.name = name(&a.name);
            let mut seen = HashSet::new();
            a.widgets
                .retain(|w| valid_id(&w.id) && CONTEXTS.contains(&w.context.as_str()) && seen.insert(w.id.clone()));
            a.widgets.truncate(MAX_WIDGETS);
            a.widgets = std::mem::take(&mut a.widgets).into_iter().map(Widget::sanitized).collect();
        }
        if self.arrangements.is_empty() {
            return Self::default();
        }
        if !self.arrangements.iter().any(|a| a.id == self.current) {
            self.current = self.arrangements[0].id.clone();
        }
        self
    }

    pub fn widgets(&self) -> &[Widget] {
        self.arrangements.iter().find(|a| a.id == self.current).map_or(&[], |a| a.widgets.as_slice())
    }

    pub fn shown(&self) -> impl Iterator<Item = &Widget> {
        self.widgets().iter().filter(|w| w.on)
    }

    pub fn find_mut(&mut self, id: &str) -> Option<&mut Widget> {
        let current = self.current.clone();
        self.arrangements.iter_mut().find(|a| a.id == current)?.widgets.iter_mut().find(|w| w.id == id)
    }

    /// Whether a widget on screen shows `item`: what nobody looks at is not read.
    pub fn shows(&self, item: &str) -> bool {
        self.shown().any(|w| w.items.iter().any(|i| i == item))
    }
}
