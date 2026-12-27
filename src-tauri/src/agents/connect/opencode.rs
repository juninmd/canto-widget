//! OpenCode takes a plugin: one file of ours in its folder, which speaks both its first and its second version.
use std::path::Path;

use super::super::config;
use crate::error::Result;

/// First line of the file, which tells it from a `canto.js` somebody else wrote.
const MARK: &str = "// Canto";
const TEMPLATE: &str = include_str!("opencode.js");

fn mine(file: &Path) -> bool {
    std::fs::read_to_string(file).is_ok_and(|t| t.starts_with(MARK))
}

pub fn write(file: &Path, program: &Path, id: &str) -> Result<()> {
    if file.exists() && !mine(file) {
        return Err(config(
            "já existe um canto.js que não é nosso na pasta plugins do OpenCode",
            "there is already a canto.js that is not ours in OpenCode's plugins folder",
        ));
    }
    let text = TEMPLATE
        .replace("\"__PROGRAM__\"", &serde_json::to_string(&program.to_string_lossy())?)
        .replace("\"__ACCOUNT__\"", &serde_json::to_string(id)?);
    if std::fs::read_to_string(file).is_ok_and(|now| now == text) {
        return Ok(());
    }
    crate::store::write_bytes_atomic(file, text.as_bytes())
}

pub fn remove(file: &Path, id: &str) -> Result<()> {
    if mine(file) && std::fs::read_to_string(file)?.contains(id) {
        std::fs::remove_file(file)?;
    }
    Ok(())
}
