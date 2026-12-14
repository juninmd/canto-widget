use super::*;

fn pos(symbol: &str, qty: f64, avg: f64) -> Position {
    Position { symbol: symbol.into(), qty, avg }
}

#[test]
fn only_followed_assets_with_sane_numbers_get_through() {
    assert_eq!(clean(vec![pos("BTC/USD", 0.05, 29000.0), pos("IBOV", 10.0, 0.0)]).unwrap().len(), 2);
    assert!(clean(vec![pos("PETR4", 1.0, 1.0)]).is_err(), "not one of the 24 assets");
    assert!(clean(vec![pos("IBOV", 0.0, 1.0)]).is_err(), "nothing held");
    assert!(clean(vec![pos("IBOV", -1.0, 1.0)]).is_err());
    assert!(clean(vec![pos("IBOV", 1.0, -1.0)]).is_err());
    assert!(clean(vec![pos("IBOV", f64::NAN, 1.0)]).is_err());
    assert!(clean(vec![pos("IBOV", 1.0, f64::INFINITY)]).is_err());
    assert!(clean(vec![pos("IBOV", 1e300, 1.0)]).is_err());
    assert!(clean(vec![pos("IBOV", 1.0, 1.0), pos("IBOV", 2.0, 2.0)]).is_err(), "one position per asset");
    assert!(clean(vec![]).unwrap().is_empty());
}

#[test]
fn the_wallet_is_sealed_survives_a_restart_and_a_password_change() {
    let dir = std::env::temp_dir().join(format!("canto-wallet-{}-{}", std::process::id(), crate::model::now_ms()));
    let st = AppState::new(dir);
    st.create("senha-velha-forte").unwrap();
    assert!(st.wallet().unwrap().positions.is_empty(), "empty by default");
    st.save_wallet(&Wallet { positions: vec![pos("BTC/USD", 0.05, 29000.0)] }).unwrap();
    let raw = std::fs::read_to_string(crate::store::wallet_path(&st.dir)).unwrap();
    assert!(!raw.contains("BTC") && !raw.contains("29000"), "nothing in clear on disk");
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    assert_eq!(st.wallet().unwrap().positions, vec![pos("BTC/USD", 0.05, 29000.0)]);
    let _ = std::fs::remove_dir_all(&st.dir);
}
