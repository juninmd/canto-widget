//! The session behind the volume flyout and the media keys (Windows 10 1809 or newer; older ones answer nothing).
use windows::Media::Control::{
    GlobalSystemMediaTransportControlsSession as Session, GlobalSystemMediaTransportControlsSessionManager as Manager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status,
};

use super::{Act, Track};

pub const SUPPORTED: bool = true;

fn session() -> Option<Session> {
    // No player open comes back as an error, not as an empty answer.
    Manager::RequestAsync().ok()?.join().ok()?.GetCurrentSession().ok()
}

pub fn read() -> Option<Track> {
    let session = session()?;
    let info = session.GetPlaybackInfo().ok()?;
    let status = info.PlaybackStatus().ok()?;
    if status != Status::Playing && status != Status::Paused {
        return None;
    }
    let next = info.Controls().and_then(|c| c.IsNextEnabled()).unwrap_or(false);
    let about = session.TryGetMediaPropertiesAsync().ok()?.join().ok()?;
    let text = |s: windows::core::Result<windows::core::HSTRING>| s.map(|s| s.to_string_lossy()).unwrap_or_default();
    Track::new(&text(about.Title()), &text(about.Artist()), status == Status::Playing, next)
}

pub fn act(act: Act) -> bool {
    let done = |s: Session| match act {
        Act::Toggle => s.TryTogglePlayPauseAsync(),
        Act::Next => s.TrySkipNextAsync(),
    };
    session().is_some_and(|s| done(s).and_then(|op| op.join()).unwrap_or(false))
}
