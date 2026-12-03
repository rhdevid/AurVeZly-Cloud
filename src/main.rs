//! AurVeZly Cloud authentication service.
//!
//! A private Axum service that owns user accounts, Argon2id password hashing,
//! and PostgreSQL-backed sessions. It is reachable only from the Hono gateway
//! over the internal Docker network.

mod config;
mod db;
mod error;
mod middleware;
mod models;
mod routes;
mod security;
mod state;
mod validation;

use std::{error::Error, sync::Arc, time::Duration};

use sqlx::postgres::{PgConnectOptions, PgPoolOptions};
use tokio::net::TcpListener;
use tower_http::{limit::RequestBodyLimitLayer, trace::TraceLayer};

use crate::{config::Config, state::AppState};

/// Maximum accepted request body size for auth endpoints, in bytes.
const MAX_REQUEST_BODY_BYTES: usize = 16 * 1024;

/// Boots the HTTP server: loads configuration, connects to PostgreSQL, runs
/// migrations, and serves the auth router until `Ctrl+C` is received.
#[tokio::main]
async fn main() -> Result<(), Box<dyn Error>> {
    tracing_subscriber::fmt()
        .with_env_filter(std::env::var("RUST_LOG").unwrap_or_else(|_| "info".to_string()))
        .init();

    let config = Config::from_env()?;

    // Build connection options with SSL mode (Supabase requires `require`).
    let connect_options: PgConnectOptions = config.database_url.parse()?;
    let connect_options = connect_options.ssl_mode(config.db_ssl_mode.parse()?);

    let pool = PgPoolOptions::new()
        .max_connections(config.db_pool_size)
        .acquire_timeout(Duration::from_secs(config.db_acquire_timeout_secs))
        .connect_with(connect_options)
        .await?;

    sqlx::migrate!().run(&pool).await?;

    let state = Arc::new(AppState {
        db: pool,
        cookie_secure: config.cookie_secure,
        session_ttl_hours: config.session_ttl_hours,
    });

    let app = routes::router(state)
        .layer(axum::middleware::from_fn(middleware::no_store))
        .layer(RequestBodyLimitLayer::new(MAX_REQUEST_BODY_BYTES))
        .layer(TraceLayer::new_for_http());

    let listener = TcpListener::bind(config.bind_addr).await?;
    tracing::info!("AurVeZly auth service listening on {}", config.bind_addr);

    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await?;

    Ok(())
}
