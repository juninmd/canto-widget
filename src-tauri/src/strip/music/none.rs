//! macOS 15.4 closed its media controls to other programs, and phones have no pill.
use super::{Act, Track};

pub const SUPPORTED: bool = false;

pub fn read() -> Option<Track> {
    None
}

pub fn act(_act: Act) -> bool {
    false
}
