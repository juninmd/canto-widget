use super::*;

const WAV: &[u8] = b"RIFF\x24\0\0\0WAVEfmt ";

fn scratch(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("canto-sound-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn file(dir: &Path, name: &str, bytes: &[u8]) -> PathBuf {
    let path = dir.join(name);
    std::fs::write(&path, bytes).unwrap();
    path
}

#[test]
fn an_added_sound_outlives_the_original_file_until_it_is_removed() {
    let dir = scratch("keep");
    let source = file(&dir, "Sino da vó.wav", WAV);
    let sound = add(&dir, &source).unwrap();
    std::fs::remove_file(source).unwrap();
    assert_eq!(sound.name, "Sino da vó");
    assert_eq!(list(&dir), std::slice::from_ref(&sound));
    assert_eq!(read(&dir, &sound.id).unwrap(), WAV);
    assert!(remove(&dir, &sound.id).unwrap().is_empty());
    assert!(read(&dir, &sound.id).is_err());
    assert!(!folder(&dir).join(&sound.id).exists(), "the copy goes too");
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn what_is_not_audio_or_is_too_big_is_refused_and_leaves_nothing_behind() {
    let dir = scratch("refuse");
    assert!(add(&dir, &file(&dir, "nota.mp3", b"minha senha")).is_err(), "a renamed text file");
    assert!(add(&dir, &file(&dir, "vazio.wav", b"")).is_err());
    let big = [WAV, &vec![0; MAX_BYTES as usize]].concat();
    assert!(add(&dir, &file(&dir, "disco.wav", &big)).is_err());
    assert!(!folder(&dir).exists());
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn an_id_outside_the_list_never_becomes_a_path() {
    let dir = scratch("path");
    file(&dir, "vault.json", b"segredo");
    add(&dir, &file(&dir, "a.wav", WAV)).unwrap();
    for id in ["../vault.json", "sons.json", ""] {
        assert!(read(&dir, id).is_err(), "{id:?}");
        assert_eq!(remove(&dir, id).unwrap().len(), 1);
    }
    assert!(dir.join("vault.json").exists());
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn the_list_stops_at_its_limit() {
    let dir = scratch("limit");
    let source = file(&dir, "a.wav", WAV);
    (0..MAX_SOUNDS).for_each(|_| drop(add(&dir, &source).unwrap()));
    assert!(add(&dir, &source).is_err());
    assert_eq!(list(&dir).len(), MAX_SOUNDS);
    std::fs::remove_dir_all(dir).unwrap();
}

#[test]
fn every_offered_format_is_known_by_its_first_bytes() {
    for magic in [&b"ID3\x04"[..], b"\xFF\xFB\x90", b"\xFF\xF1\x50", b"OggS", b"fLaC", b"\0\0\0\x20ftypM4A ", WAV] {
        assert!(is_audio(magic), "{magic:?}");
    }
    assert!(!is_audio(b"RIFF\x24\0\0\0AVI "), "a video in the same container");
}
