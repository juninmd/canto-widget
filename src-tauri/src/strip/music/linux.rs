//! MPRIS: players publish themselves on the session bus, and the desktop's own media keys use the same door.
use std::collections::HashMap;
use std::sync::{Mutex, OnceLock};
use std::time::Duration;

use zbus::blocking::{connection, fdo::DBusProxy, proxy, Connection, Proxy};
use zbus::proxy::CacheProperties;
use zbus::zvariant::OwnedValue;

use super::{Act, Track};
use crate::resilient::LockExt;

pub const SUPPORTED: bool = true;

const PREFIX: &str = "org.mpris.MediaPlayer2.";

fn bus() -> Option<&'static Connection> {
    static BUS: OnceLock<Option<Connection>> = OnceLock::new();
    BUS.get_or_init(|| connection::Builder::session().ok()?.method_timeout(Duration::from_secs(2)).build().ok())
        .as_ref()
}

fn player(name: String) -> Option<Proxy<'static>> {
    proxy::Builder::new(bus()?)
        .destination(name)
        .ok()?
        .path("/org/mpris/MediaPlayer2")
        .ok()?
        .interface("org.mpris.MediaPlayer2.Player")
        .ok()?
        .cache_properties(CacheProperties::No)
        .build()
        .ok()
}

fn text(about: &HashMap<String, OwnedValue>, key: &str) -> String {
    let Some(value) = about.get(key).and_then(|v| v.try_clone().ok()) else { return String::new() };
    // The artist is a list by the standard, and a plain text in a few players.
    match Vec::<String>::try_from(value.clone()) {
        Ok(names) => names.join(", "),
        Err(_) => String::try_from(value).unwrap_or_default(),
    }
}

fn track(player: &Proxy<'_>) -> Option<Track> {
    let playing = match player.get_property::<String>("PlaybackStatus").ok()?.as_str() {
        "Playing" => true,
        "Paused" => false,
        _ => return None,
    };
    let about = player.get_property::<HashMap<String, OwnedValue>>("Metadata").ok()?;
    let next = player.get_property("CanGoNext").unwrap_or(false);
    Track::new(&text(&about, "xesam:title"), &text(&about, "xesam:artist"), playing, next)
}

/// The one playing, or else the one last heard: resuming must not start another player that was paused all along.
fn pick(players: &[(&str, bool)], last: &str) -> Option<usize> {
    let find = |ok: &dyn Fn(&(&str, bool)) -> bool| players.iter().position(ok);
    find(&|p| p.1 && p.0 == last).or_else(|| find(&|p| p.1)).or_else(|| find(&|p| p.0 == last))
}

fn current() -> Option<(Proxy<'static>, Track)> {
    static LAST: Mutex<String> = Mutex::new(String::new());
    let names = DBusProxy::new(bus()?).ok()?.list_names().ok()?;
    let mut players: Vec<_> = names
        .iter()
        .filter(|n| n.as_str().starts_with(PREFIX))
        .filter_map(|n| player(n.to_string()))
        .filter_map(|p| track(&p).map(|t| (p, t)))
        .collect();
    let known: Vec<_> = players.iter().map(|(p, t)| (p.destination().as_str(), t.playing)).collect();
    let mut last = LAST.lock_safe();
    let at = pick(&known, &last)?;
    *last = known[at].0.to_string();
    Some(players.swap_remove(at))
}

pub fn read() -> Option<Track> {
    current().map(|(_, track)| track)
}

pub fn act(act: Act) -> bool {
    let method = match act {
        Act::Toggle => "PlayPause",
        Act::Next => "Next",
    };
    current().is_some_and(|(player, _)| player.call_method(method, &()).is_ok())
}

#[cfg(test)]
mod tests {
    use super::pick;

    #[test]
    fn resuming_goes_back_to_the_player_that_was_paused_and_not_to_another_one() {
        assert_eq!(pick(&[("a", false), ("b", true)], ""), Some(1));
        assert_eq!(pick(&[("a", false), ("b", false)], "b"), Some(1));
        assert_eq!(pick(&[("a", true), ("b", false)], "b"), Some(0), "the other one was started since");
        assert_eq!(pick(&[("a", true), ("b", true)], "b"), Some(1), "with two playing it does not jump between them");
        assert_eq!(pick(&[("a", false)], "b"), None, "never heard: nothing to resume");
    }
}
