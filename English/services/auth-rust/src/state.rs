//! Shared application state injected into every Axum handler.

use sqlx::PgPool;

/// State cloned into each request handler through `axum::extract::State`.
#[derive(Clone)]
pub struct AppState {
    /// Connection pool used for all PostgreSQL access.
    pub db: PgPool,
    /// Whether issued session cookies must include the `Secure` attribute.
    pub cookie_secure: bool,
    /// Session lifetime in hours used when computing cookie `Max-Age`.
    pub session_ttl_hours: i64,
}
