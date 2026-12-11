use super::*;

/// Wraps a payload the way the page ships it: inside a JSON string literal of a flight chunk, in two pieces.
fn page(payload: &str) -> String {
    let (a, b) = payload.split_at(payload.len() / 2);
    let chunk = |s: &str| format!("<script>self.__next_f.push([1,{}])</script>", serde_json::to_string(s).unwrap());
    format!("<html>{}{}</html>", chunk(a), chunk(b))
}

const MODELS: &str = r#"{"props":{"models":[
  {"slug":"aurora-4","name":"Aurora 4","modelCreatorName":"Lumen Labs","intelligenceIndex":57.25,
   "price1mInputTokens":2,"price1mOutputTokens":10,"medianOutputTokensPerSecond":142.7},
  {"slug":"nimbus","name":"Nimbus Ultra","intelligenceIndex":null},
  {"slug":"orca","name":"Orca Think","modelCreatorName":null,"intelligenceIndex":61,"price1mInputTokens":null},
  {"slug":"velho","name":"Velho","deprecated":true,"intelligenceIndex":70},
  {"slug":"brisa","name":"Brisa Mini","intelligenceIndex":40.5,"price1mInputTokens":0,"price1mOutputTokens":0,
   "medianOutputTokensPerSecond":0},
  {"name":"Sem slug","intelligenceIndex":50},
  {"slug":"tipo-errado","name":"Tipo errado","intelligenceIndex":"alto"}
]}}"#;

#[test]
fn reads_the_index_price_and_speed_from_the_embedded_list() {
    let models = parse_page(&page(MODELS)).unwrap();
    let ids: Vec<_> = models.iter().map(|m| m.id.as_str()).collect();
    assert_eq!(ids, ["aurora-4", "orca", "brisa"], "deprecated and unscored models are dropped");
    let a = &models[0];
    assert_eq!((a.name.as_str(), a.creator.as_str(), a.score), ("Aurora 4", "Lumen Labs", 57.25));
    assert_eq!((a.price, a.speed), (Some(4.0), Some(142.7)), "blended 3:1 input/output");
}

#[test]
fn missing_or_zero_measures_leave_the_field_empty() {
    let models = parse_page(&page(MODELS)).unwrap();
    assert_eq!((models[1].creator.as_str(), models[1].price, models[1].speed), ("", None, None));
    assert_eq!((models[2].price, models[2].speed), (None, None), "zero means not measured");
}

#[test]
fn a_page_without_the_model_list_is_an_error_not_an_empty_ranking() {
    let err = parse_page("<html>outra coisa</html>").unwrap_err();
    assert_eq!(err, FetchError::Format);
    assert!(!err.message().starts_with("sem resposta"), "the site answered: it's the format, not the network");
    let other = page(r#"{"models":[{"slug":"x","name":"sem índice"}]}"#);
    assert!(parse_page(&other).is_err());
}

#[test]
fn a_missing_name_falls_back_to_the_id_and_long_text_is_cut() {
    let long = "x".repeat(500);
    let body = format!(r#"{{"models":[{{"slug":"m-1","intelligenceIndex":1,"modelCreatorName":"{long}"}}]}}"#);
    let models = parse_page(&page(&body)).unwrap();
    assert_eq!(models[0].name, "m-1");
    assert_eq!(models[0].creator.chars().count(), MAX_TEXT);
}

#[test]
fn items_without_slug_use_their_id() {
    let body = page(r#"{"initialModels":[{"id":"uuid-1","name":"Sem slug","intelligenceIndex":50}]}"#);
    assert_eq!(parse_page(&body).unwrap()[0].id, "uuid-1");
}

#[test]
fn a_scored_list_with_no_readable_item_is_a_format_error() {
    let body = page(r#"{"models":[{"name":"Sem id","intelligenceIndex":50}]}"#);
    assert_eq!(parse_page(&body).unwrap_err(), FetchError::Format);
}

#[test]
fn errors_read_as_pt_br_for_the_ui() {
    assert!(FetchError::RateLimited.message().contains("limite"));
    assert!(FetchError::Network("dns".into()).message().contains("sem resposta"));
}

#[test]
fn each_model_carries_its_sheet() {
    let body = r#"{"models":[{"slug":"m","name":"M","intelligenceIndex":50,"contextWindowTokens":1000000,
      "releaseDate":"2026-09-30","isOpenWeights":false,"price1mInputTokens":5,"price1mOutputTokens":25}]}"#;
    let m = &parse_page(&page(body)).unwrap()[0];
    assert_eq!((m.details.context, m.details.released.as_deref()), (Some(1_000_000), Some("2026-09-30")));
    assert_eq!((m.details.input_price, m.details.output_price, m.price), (Some(5.0), Some(25.0), Some(10.0)));
}

#[test]
fn a_ranking_sealed_before_the_sheet_still_reads() {
    let old: Model =
        serde_json::from_str(r#"{"id":"a","name":"A","creator":"","score":1,"price":null,"speed":null}"#).unwrap();
    assert_eq!(old.details, Details::default());
    let json = serde_json::to_value(&old).unwrap();
    assert!(json.get("context").is_some(), "the sheet is flattened for the webview");
}

#[test]
fn the_index_version_is_read_from_the_page() {
    assert_eq!(
        index_version("<p>Artificial Analysis Intelligence Index v5.0 incorporates 9 evaluations.</p>").as_deref(),
        Some("5.0")
    );
    let both = "Intelligence Index v4.10 ... Intelligence Index v4.9 ... Intelligence Index v.";
    assert_eq!(index_version(both).as_deref(), Some("4.10"));
    assert_eq!(index_version("Intelligence Index v12.").as_deref(), Some("12"));
    assert_eq!(index_version("Intelligence Index"), None);
}

#[test]
fn the_scored_initial_models_win_over_a_plain_name_list() {
    let body = r#"{"initialModels":[{"slug":"carbon","name":"Gemini 4 Carbon","intelligenceIndex":59.4},
      {"slug":"argon","name":"Gemini 4 Argon","intelligenceIndex":null}],
      "nav":{"models":[{"slug":"carbon","name":"Gemini 4 Carbon","releaseSlug":"x"}]},
      "chart":{"topModels":[{"slug":"old","name":"Antigo","intelligenceIndex":40}]}}"#;
    let models = parse_page(&page(body)).unwrap();
    assert_eq!(models.iter().map(|m| m.id.as_str()).collect::<Vec<_>>(), ["carbon"]);
}

#[test]
fn multibyte_utf8_before_models_key_does_not_panic() {
    let body = r#"{"notas":"caféodels":[1],"models":[{"slug":"a","name":"A","intelligenceIndex":10}]}"#;
    let models = parse_page(&page(body)).unwrap();
    assert_eq!(models.len(), 1);
    assert_eq!(models[0].id, "a");
}

/// Smoke test against the live page: `cargo test --lib live_leaderboard -- --ignored --nocapture`.
#[test]
#[ignore = "network"]
fn live_leaderboard() {
    let page = fetch().expect("the leaderboard answers and has a scored list");
    let mut models = page.models;
    models.sort_by(|a, b| b.score.total_cmp(&a.score));
    for m in models.iter().take(10) {
        println!("{:>6.2}  {}  ({})", m.score, m.name, m.id);
    }
    println!("{} models, index {:?}", models.len(), page.index);
    assert!(models.len() >= 30, "only {} scored models", models.len());
    assert!(page.index.is_some(), "no Intelligence Index version on the page");
}

#[test]
fn variants_take_their_release_date_from_the_family_list_and_read_the_new_speed_key() {
    let body = page(
        r#"{"releases":[{"slug":"aurora-4","name":"Aurora 4","releaseDate":"2026-11-09"}],"models":[
        {"id":"u1","name":"Aurora 4 (High)","suffix":"High","release":{"slug":"aurora-4","name":"Aurora 4"},
         "intelligenceIndex":60,"outputSpeed":84.5},
        {"id":"u2","name":"Solo","release":{"slug":"solo","name":"Solo"},"intelligenceIndex":40}]}"#,
    );
    let models = parse_page(&body).unwrap();
    assert_eq!(models[0].details.released.as_deref(), Some("2026-11-09"));
    assert_eq!((models[0].speed, models[0].details.effort.as_deref()), (Some(84.5), Some("High")));
    assert_eq!(models[1].details.released, None, "a family the list doesn't name stays undated");
}
