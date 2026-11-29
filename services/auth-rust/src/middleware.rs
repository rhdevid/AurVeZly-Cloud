//! Cross-cutting HTTP middleware.

use axum::{
    extract::Request,
    http::{header, HeaderValue},
    middleware::Next,
    response::Response,
};

/// Forces `Cache-Control: no-store` and `X-Content-Type-Options: nosniff`.
///
/// Applied to every response so authenticated payloads are never cached by
/// intermediaries and content sniffing is disabled.
pub async fn no_store(request: Request, next: Next) -> Response {
    let mut response = next.run(request).await;
    response
        .headers_mut()
        .insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    response.headers_mut().insert(
        header::X_CONTENT_TYPE_OPTIONS,
        HeaderValue::from_static("nosniff"),
    );
    response
}
