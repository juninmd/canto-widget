//! What the bird on the pill may do for the person. Plain preferences, saved with the pill's.
use serde::{Deserialize, Serialize};

const NAME: &str = "Tori";
const NAME_CHARS: usize = 16;

/// How it tells something: a line in the numbers' place, or only its pose.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Voice {
    #[default]
    Line,
    Pose,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct HelperConfig {
    pub name: String,
    pub voice: Voice,
    /// Suggests a task that fits before the next event.
    pub next: bool,
    /// Text or a link dropped on the pill becomes a task or a note.
    pub drop: bool,
    pub pause: bool,
    pub rain: bool,
    pub birthday: bool,
    /// Sums the day up from `day_end` on.
    pub close: bool,
    /// The CI, the services and the PRs: what the bird did before it helped.
    pub ci: bool,
    /// Local hour, 0..=23.
    pub day_end: u8,
}

impl Default for HelperConfig {
    fn default() -> Self {
        Self {
            name: NAME.into(),
            voice: Voice::Line,
            next: true,
            drop: true,
            pause: true,
            rain: true,
            birthday: true,
            close: true,
            ci: true,
            day_end: 18,
        }
    }
}

impl HelperConfig {
    pub fn sanitized(mut self) -> Self {
        let name: String = self.name.chars().filter(|c| !c.is_control()).take(NAME_CHARS).collect();
        self.name = if name.trim().is_empty() { NAME.into() } else { name.trim().into() };
        self.day_end = self.day_end.min(23);
        self
    }
}
