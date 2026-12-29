use super::*;

const SCREEN: Area = (0.0, 0.0, 1920.0, 1040.0);
const SECOND: Area = (1920.0, 0.0, 1280.0, 1000.0);

#[test]
fn position_inside_any_monitor_is_valid() {
    assert!(fits((100.0, 100.0), (420.0, 580.0), &[SCREEN]));
    assert!(fits((2000.0, 300.0), (420.0, 580.0), &[SCREEN, SECOND]));
}

#[test]
fn disconnected_monitor_or_leaking_window_falls_back_to_the_corner() {
    assert!(!fits((2000.0, 300.0), (420.0, 580.0), &[SCREEN]), "window would land off-screen");
    assert!(!fits((1700.0, 100.0), (420.0, 580.0), &[SCREEN]), "half the window is off-screen");
    assert!(!fits((100.0, 100.0), (420.0, 580.0), &[]), "no monitor at all");
}

#[test]
fn mixed_dpi_physical_position_uses_each_monitors_scale() {
    let primary = ((0.0, 0.0, 3840.0, 2100.0), 2.0);
    let secondary = ((3840.0, 0.0, 1920.0, 1040.0), 1.0);
    assert!(fits_physical((3900.0, 100.0), (420.0, 580.0), &[primary, secondary]));
    assert!(!fits_physical((5500.0, 100.0), (420.0, 580.0), &[primary, secondary]));
}

#[test]
fn old_or_empty_config_stays_always_on_top() {
    let cfg: WindowConfig = serde_json::from_str("{}").unwrap();
    assert_eq!(cfg, WindowConfig::default());
    assert!(cfg.always_on_top);
}

#[test]
fn mini_mode_is_off_in_old_files_and_survives_a_round_trip() {
    assert!(!serde_json::from_str::<WindowConfig>(r#"{"posicao":[1.0,2.0]}"#).unwrap().mini);
    let cfg = WindowConfig { mini: true, ..WindowConfig::default() };
    let back: WindowConfig = serde_json::from_str(&serde_json::to_string(&cfg).unwrap()).unwrap();
    assert!(back.mini);
}

#[test]
fn sidebar_is_off_in_old_files_and_survives_a_round_trip() {
    assert!(!serde_json::from_str::<WindowConfig>(r#"{"mini":true}"#).unwrap().sidebar);
    let cfg = WindowConfig { sidebar: true, ..WindowConfig::default() };
    let back: WindowConfig = serde_json::from_str(&serde_json::to_string(&cfg).unwrap()).unwrap();
    assert!(back.sidebar);
}

#[test]
fn sidebar_side_and_monitor_default_to_right_and_the_widgets_own() {
    let cfg: WindowConfig = serde_json::from_str(r#"{"sidebar":true}"#).unwrap();
    assert_eq!((cfg.sidebar_side, cfg.sidebar_monitor), (Side::Right, None));
    let left = WindowConfig { sidebar_side: Side::Left, sidebar_monitor: Some("DELL".into()), ..cfg };
    let text = serde_json::to_string(&left).unwrap();
    assert!(text.contains(r#""sidebar_side":"left""#));
    assert_eq!(serde_json::from_str::<WindowConfig>(&text).unwrap(), left);
}

#[test]
fn legacy_config_deserializes_portuguese_keys() {
    let legacy = r#"{"posicao":[10.0,20.0],"tamanho":[300.0,400.0],"sempre_no_topo":false}"#;
    let cfg: WindowConfig = serde_json::from_str(legacy).unwrap();
    assert_eq!(cfg.position, Some((10.0, 20.0)));
    assert_eq!(cfg.size, Some((300.0, 400.0)));
    assert!(!cfg.always_on_top);
}

#[test]
fn a_size_the_window_cannot_have_falls_back_to_the_default() {
    assert_eq!(
        usable_size(Some((160.0, 28.0))),
        (DEFAULT_WIDTH, DEFAULT_HEIGHT),
        "the iconic rect would reopen the widget as a sliver"
    );
    assert_eq!(usable_size(None), (DEFAULT_WIDTH, DEFAULT_HEIGHT));
    assert_eq!(usable_size(Some((300.0, 900.0))), (DEFAULT_WIDTH, DEFAULT_HEIGHT), "below the declared minimum");
    assert_eq!(usable_size(Some((498.0, 768.0))), (498.0, 768.0));
}

#[test]
fn a_minimized_window_never_saves_its_iconic_geometry() {
    let src = include_str!("state.rs").replace('\r', "");
    let body = &src[src.find("pub fn record(").unwrap()..src.find("#[tauri::command]").unwrap()];
    assert!(body.contains("is_minimized()"), "the 160x28 shell rect would be saved as the widget size");
}

#[test]
fn only_persists_when_something_changed() {
    let dir = std::env::temp_dir().join(format!("canto-janela-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    let j = WindowState::load(&dir);
    j.change(|c| c.always_on_top = true);
    j.save_if_dirty(&dir).unwrap();
    assert!(!path(&dir).exists(), "persisted without any change");
    j.change(|c| c.position = Some((10.0, 20.0)));
    j.save_if_dirty(&dir).unwrap();
    assert_eq!(WindowState::load(&dir).cfg().position, Some((10.0, 20.0)));
    let _ = std::fs::remove_dir_all(&dir);
}
