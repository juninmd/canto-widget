use std::path::{Path, PathBuf};

/// File names and AAD strings are frozen: renaming any of them makes existing tokens unreadable.
const TOKEN_FILE: &str = "mcp_token.json";
pub(crate) const TOKEN_AAD: &[u8] = b"canto-mcp-token-v1";
const AGENTS_FILE: &str = "mcp_agents.json";
pub(crate) const AGENTS_AAD: &[u8] = b"canto-mcp-agents-v1";

pub(crate) fn token_path(dir: &Path) -> PathBuf {
    dir.join(TOKEN_FILE)
}

pub(crate) fn agents_path(dir: &Path) -> PathBuf {
    dir.join(AGENTS_FILE)
}
