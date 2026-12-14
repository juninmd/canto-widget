//! Why an update check or download failed, in a form the webview can word in the user's language.
use std::error::Error as StdError;

use serde::Serialize;

#[derive(Serialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum FailureKind {
    /// The server's certificate was refused: corporate VPN/proxy re-signing traffic, wrong clock, expired chain.
    Certificate,
    Dns,
    Proxy,
    Timeout,
    Refused,
    /// Reachable network, but no usable answer (offline, reset, anything not classified above).
    Connection,
    /// The downloaded installer does not match the project's signature; never retried insecurely.
    Signature,
    NotFound,
    UpToDate,
    Other,
}

#[derive(Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct UpdateFailure {
    pub kind: FailureKind,
    /// The technical text, for "details": no URL, so a token in a query string never reaches the screen.
    pub detail: String,
}

impl UpdateFailure {
    pub fn new(kind: FailureKind, detail: impl Into<String>) -> Self {
        Self { kind, detail: detail.into() }
    }
}

/// The error and everything it wraps, lowercased: rustls and hyper hide the real cause several `source()` deep.
fn chain_text(e: &(dyn StdError + 'static)) -> String {
    let mut parts = vec![e.to_string()];
    let mut next = e.source();
    while let Some(inner) = next {
        parts.push(inner.to_string());
        next = inner.source();
    }
    parts.join(": ")
}

pub fn classify_text(text: &str, timed_out: bool) -> FailureKind {
    let t = text.to_lowercase();
    let has = |needles: &[&str]| needles.iter().any(|n| t.contains(n));
    if has(&["certificate", "unknownissuer", "unknown issuer", "notvalidforname", "invalid peer"]) {
        FailureKind::Certificate
    } else if has(&["proxy", "tunnel"]) {
        FailureKind::Proxy
    } else if has(&[
        "dns error",
        "failed to lookup",
        "name or service not known",
        "no such host",
        "nodename nor servname",
        "no address associated",
    ]) {
        FailureKind::Dns
    } else if timed_out || has(&["timed out", "deadline has elapsed"]) {
        FailureKind::Timeout
    } else if has(&["connection refused"]) {
        FailureKind::Refused
    } else {
        FailureKind::Connection
    }
}

pub fn from_reqwest(e: reqwest::Error) -> UpdateFailure {
    let timed_out = e.is_timeout();
    let e = e.without_url();
    let detail = chain_text(&e);
    UpdateFailure::new(classify_text(&detail, timed_out), detail)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_vpn_that_re_signs_traffic_is_a_certificate_problem_not_a_dead_connection() {
        let rustls = "error sending request: client error (Connect): invalid peer certificate: UnknownIssuer";
        assert_eq!(classify_text(rustls, false), FailureKind::Certificate);
        assert_eq!(classify_text("invalid peer certificate: Expired", false), FailureKind::Certificate);
        assert_eq!(classify_text("invalid peer certificate: NotValidForName", false), FailureKind::Certificate);
    }

    #[test]
    fn dns_proxy_timeout_and_refusal_each_get_their_own_cause() {
        assert_eq!(
            classify_text("client error (Connect): dns error: failed to lookup address information", false),
            FailureKind::Dns
        );
        assert_eq!(classify_text("proxy connect error: unsuccessful tunnel", false), FailureKind::Proxy);
        assert_eq!(classify_text("operation timed out", false), FailureKind::Timeout);
        assert_eq!(classify_text("whatever", true), FailureKind::Timeout);
        assert_eq!(classify_text("tcp connect error: Connection refused (os error 111)", false), FailureKind::Refused);
        assert_eq!(classify_text("connection reset by peer", false), FailureKind::Connection);
    }

    #[test]
    fn the_cause_is_found_below_the_wrapper_error() {
        #[derive(Debug)]
        struct Outer(std::io::Error);
        impl std::fmt::Display for Outer {
            fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
                f.write_str("error sending request")
            }
        }
        impl StdError for Outer {
            fn source(&self) -> Option<&(dyn StdError + 'static)> {
                Some(&self.0)
            }
        }
        let e = Outer(std::io::Error::other("invalid peer certificate: UnknownIssuer"));
        assert_eq!(classify_text(&chain_text(&e), false), FailureKind::Certificate);
    }
}
