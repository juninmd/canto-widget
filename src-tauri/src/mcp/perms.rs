//! What each resource switch in Settings lets an agent do.
use serde::{Deserialize, Serialize};

/// One switch per resource. Reads are on except the private ones (notes, clipboard, e-mail, contacts); writes are off.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Perms {
    pub notifications: bool,
    pub tasks: bool,
    pub notes: bool,
    pub agenda: bool,
    pub prs: bool,
    pub system: bool,
    pub weather: bool,
    pub agents: bool,
    pub models: bool,
    pub status: bool,
    pub market: bool,
    pub mentions: bool,
    pub repos: bool,
    pub steam: bool,
    pub health: bool,
    pub clipboard: bool,
    pub gmail: bool,
    pub contacts: bool,
    pub tasks_write: bool,
    pub notes_write: bool,
    pub notify_write: bool,
    pub actions_write: bool,
    /// Its own switch: a routine opens programs and calls webhooks, which "actions" never promised.
    pub routines_run: bool,
}

impl Default for Perms {
    fn default() -> Self {
        Self {
            notifications: true,
            tasks: true,
            notes: false,
            agenda: true,
            prs: true,
            system: true,
            weather: true,
            agents: true,
            models: true,
            status: true,
            market: true,
            mentions: true,
            repos: true,
            steam: true,
            health: true,
            clipboard: false,
            gmail: false,
            contacts: false,
            tasks_write: false,
            notes_write: false,
            notify_write: false,
            actions_write: false,
            routines_run: false,
        }
    }
}

impl Perms {
    pub fn allows(&self, key: &str) -> bool {
        match key {
            "notifications" => self.notifications,
            "tasks" => self.tasks,
            "notes" => self.notes,
            "agenda" => self.agenda,
            "prs" => self.prs,
            "system" => self.system,
            "weather" => self.weather,
            "agents" => self.agents,
            "models" => self.models,
            "status" => self.status,
            "market" => self.market,
            "mentions" => self.mentions,
            "repos" => self.repos,
            "steam" => self.steam,
            "health" => self.health,
            "clipboard" => self.clipboard,
            "gmail" => self.gmail,
            "contacts" => self.contacts,
            "tasks_write" => self.tasks_write,
            "notes_write" => self.notes_write,
            "notify_write" => self.notify_write,
            "actions_write" => self.actions_write,
            "routines_run" => self.routines_run,
            _ => false,
        }
    }

    /// The same switches with every write turned off.
    pub fn read_only(&self) -> Perms {
        Perms {
            tasks_write: false,
            notes_write: false,
            notify_write: false,
            actions_write: false,
            routines_run: false,
            ..self.clone()
        }
    }

    /// What this holder may do: a read-only one never writes, whatever the switches say.
    pub fn for_cred(&self, cred: &super::agents::Cred) -> Perms {
        if cred.read_only {
            self.read_only()
        } else {
            self.clone()
        }
    }
}
