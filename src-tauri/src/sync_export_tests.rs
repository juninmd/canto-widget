use super::*;
use crate::sync::hash;

#[test]
fn missing_or_own_bytes_are_written_directly() {
    let mine = hash(b"vault-a");
    assert_eq!(plan_export(None, None, None, None), ExportPlan::Write);
    assert_eq!(plan_export(Some(b"vault-a"), Some(&mine), None, None), ExportPlan::Write);
    assert_eq!(plan_export(Some(b"vault-a"), None, Some(&mine), None), ExportPlan::Write);
    assert_eq!(plan_export(Some(b"vault-a"), None, None, None), ExportPlan::MergeThenWrite);
}

#[test]
fn foreign_bytes_merge_unless_the_same_bytes_already_failed() {
    let foreign = hash(b"vault-b");
    let mine = hash(b"vault-a");
    assert_eq!(plan_export(Some(b"vault-b"), Some(&mine), None, None), ExportPlan::MergeThenWrite);
    assert_eq!(
        plan_export(Some(b"vault-b"), Some(&mine), None, Some(&foreign)),
        ExportPlan::Refuse("known-unreadable")
    );
    // A stale failure entry never blocks bytes this machine itself wrote.
    assert_eq!(plan_export(Some(b"vault-a"), Some(&mine), None, Some(&foreign)), ExportPlan::Write);
}
