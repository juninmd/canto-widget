//! What every alert about one PR/MR (or issue) starts from: its title, its link and who opened it.
use crate::calendar::{AgendaItem, Sender};
use crate::forge::ForgeItem;
use crate::notification::PR_PREFIX;

/// `kind` tells apart alerts of the same item; `tag` is what the UI reads. The picture stays the forge's own URL: the
/// UI trades it for a `data:` one through `repo_avatars`, and only when it shows it.
pub fn event(item: &ForgeItem, kind: &str, tag: &str) -> AgendaItem {
    AgendaItem {
        id: format!("{PR_PREFIX}{kind}:{}", item.reference),
        title: item.title.clone(),
        organizer: item.reference.clone(),
        link: item.url.clone(),
        tag: tag.into(),
        author: (!item.author.is_empty()).then(|| Sender {
            login: item.author.clone(),
            avatar: item.author_avatar.clone(),
            ..Default::default()
        }),
        ..Default::default()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_alert_says_who_opened_the_pull_request() {
        let mut item = crate::forge::item(7, "", "", 0);
        item.author_avatar = "https://avatars.githubusercontent.com/u/1".into();
        let who = event(&item, "ci", "ci").author.unwrap();
        assert_eq!((who.login.as_str(), who.avatar), ("octocat", item.author_avatar.clone()));
        item.author.clear();
        assert_eq!(event(&item, "ci", "ci").author, None, "a deleted account has no face");
    }
}
