use super::*;
use crate::trash::{self, Removed};
use image::{Rgba, RgbaImage};

fn state(name: &str) -> AppState {
    let dir = std::env::temp_dir().join(format!("canto-clip-img-{name}-{}-{}", std::process::id(), now_ms()));
    let st = AppState::new(dir);
    st.create("senha-mestra").unwrap();
    st
}

fn picture(shade: u8) -> RgbaImage {
    RgbaImage::from_fn(960, 300, |x, _| Rgba([shade, (x % 251) as u8, 90, 255]))
}

fn push(st: &AppState, shade: u8) -> String {
    st.clip_push_picture(&Copied::new(&picture(shade)).unwrap()).unwrap();
    st.clip_load().unwrap().items[0].id.clone()
}

fn delete(st: &AppState, id: &str) -> String {
    let removed = st
        .clip_update(|h| {
            let (gone, kept) = std::mem::take(&mut h.items).into_iter().partition(|i| i.id == id);
            h.items = kept;
            Ok((gone, true))
        })
        .unwrap();
    st.store_in_trash(Removed::Clips(removed)).unwrap()
}

fn item(id: &str, digest: &str, bytes: usize, pinned: bool) -> ClipItem {
    let image = Some(ClipPicture { width: 10, height: 10, bytes, digest: digest.into() });
    ClipItem { id: id.into(), text: String::new(), copied_at: 1, pinned, chars: 0, image }
}

fn holding(ids: std::ops::Range<usize>, bytes: usize, pinned: fn(usize) -> bool) -> ClipHistory {
    let items = ids.map(|n| item(&n.to_string(), &n.to_string(), bytes, pinned(n))).collect();
    ClipHistory { items, ..ClipHistory::default() }
}

#[test]
fn an_image_comes_back_pixel_for_pixel_and_is_never_in_the_clear_on_disk() {
    let st = state("volta");
    let id = push(&st, 7);
    let png = st.picture_open(&id, "").unwrap();
    assert_eq!(image::load_from_memory(&png).unwrap().into_rgba8(), picture(7));
    let found = files(&st.dir);
    assert_eq!(found.len(), 2, "the image and its thumbnail");
    for path in found {
        let raw = std::fs::read(path).unwrap();
        assert!(!raw.windows(4).any(|w| w == b"IHDR") && !raw.windows(8).any(|w| w == b"iVBORw0K"));
    }
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn the_thumbnail_keeps_the_proportion_and_a_small_image_its_size() {
    let copied = Copied::new(&picture(1)).unwrap();
    let thumb = image::load_from_memory(&copied.thumb).unwrap();
    assert_eq!((thumb.width(), thumb.height()), (480, 150));
    let tiny = Copied::new(&RgbaImage::new(3, 2)).unwrap();
    assert_eq!(image::load_from_memory(&tiny.thumb).unwrap().width(), 3);
    let line = Copied::new(&RgbaImage::new(5000, 1)).unwrap();
    assert_eq!(image::load_from_memory(&line.thumb).unwrap().height(), 1);
    assert!(Copied::new(&RgbaImage::new(0, 0)).is_none());
}

#[test]
fn the_same_image_again_goes_to_the_top_without_a_second_copy() {
    let st = state("repete");
    let first = push(&st, 1);
    st.clip_update(|h| Ok((h.toggle_pin(&first)?, true))).unwrap();
    push(&st, 2);
    assert_eq!(push(&st, 1), first);
    let hist = st.clip_load().unwrap();
    assert_eq!(hist.items.len(), 2);
    assert!(hist.items[0].pinned);
    assert_eq!(files(&st.dir).len(), 4);
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn images_have_a_count_and_a_size_limit_of_their_own() {
    let mut h = holding(0..MAX_KEPT + 5, 10, |_| false);
    h.push("texto", "t".into());
    assert_eq!(h.picture_ids().len(), MAX_KEPT);
    assert!(h.items.iter().any(|i| i.text == "texto"));

    h = holding(0..6, MAX_BYTES, |_| false);
    h.items.push(item("p", "p", MAX_BYTES, true));
    h.prune();
    assert_eq!(h.picture_ids().len(), 6, "five that fit in the total, plus the pinned one");
    assert!(h.picture_ids().contains("p"));
}

#[test]
fn pinned_images_stop_at_their_own_cap() {
    let mut h = holding(0..MAX_PINNED + 1, 10, |n| n < MAX_PINNED);
    assert!(h.toggle_pin(&MAX_PINNED.to_string()).is_err());
    h.toggle_pin("0").unwrap();
    h.toggle_pin(&MAX_PINNED.to_string()).unwrap();
}

#[test]
fn a_deleted_image_can_be_undone_and_its_files_go_when_it_no_longer_can() {
    let st = state("apaga");
    let id = push(&st, 1);
    let key = delete(&st, &id);
    push(&st, 2);
    assert_eq!(files(&st.dir).len(), 4, "still undoable");
    assert!(trash::undo(&st, &key).unwrap());
    assert!(st.picture_open(&id, "").is_ok());

    delete(&st, &id);
    st.lock();
    st.unlock("senha-mestra").unwrap();
    st.sweep_forgotten_pictures();
    assert_eq!(files(&st.dir).len(), 2);
    assert!(st.picture_open(&id, "").is_err());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn a_locked_vault_neither_shows_nor_sweeps_images() {
    let st = state("trancado");
    let id = push(&st, 1);
    st.lock();
    assert!(st.picture_open(&id, THUMB).is_err());
    assert!(st.clip_push_picture(&Copied::new(&picture(2)).unwrap()).is_err());
    st.sweep_forgotten_pictures();
    assert_eq!(files(&st.dir).len(), 2, "the locked history reads as empty: sweeping by it would lose everything");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn with_images_off_only_text_is_kept() {
    let st = state("desligado");
    st.clip_update(|h| Ok((h.images = false, true))).unwrap();
    st.clip_push_picture(&Copied::new(&picture(1)).unwrap()).unwrap();
    assert!(st.clip_load().unwrap().items.is_empty());
    assert!(files(&st.dir).is_empty());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn an_image_opens_with_the_new_password() {
    let st = state("senha");
    let id = push(&st, 1);
    st.change_password("senha-mestra", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    assert!(st.picture_open(&id, "").is_ok() && st.picture_open(&id, THUMB).is_ok());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn an_id_never_leaves_the_folder() {
    let st = state("caminho");
    for id in ["", "../vault", "a/b", "ABC", "a.thumb"] {
        assert!(st.picture_open(id, "").is_err(), "{id:?}");
    }
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn an_assistant_gets_the_texts_only() {
    let list = serde_json::json!({ "items": [{ "id": "1", "preview": "a" }, { "id": "2", "preview": "", "image": {} }], "images": true, "revision": "x", "max_pinned": 1 });
    let seen = super::super::saved::for_assistant(list);
    assert_eq!(seen, serde_json::json!({ "items": [{ "id": "1", "preview": "a" }] }));
}

#[test]
fn an_image_is_found_by_its_own_name_and_never_equals_a_text() {
    let image = item("1", "d", 1, false);
    let text = ClipItem { image: None, ..image.clone() };
    assert!(image.matches(&crate::text_fold::fold(crate::lang::tr("imagem", "image"))));
    assert!(!image.matches("texto"));
    assert!(!image.same_content(&text) && image.same_content(&item("2", "d", 1, true)));
}
