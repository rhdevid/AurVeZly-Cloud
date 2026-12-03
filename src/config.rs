//! Runtime configuration resolved from process environment variables.
//!
//! Every value has an explicit default so the service can boot in local
//! development with only `DATABASE_URL` provided.

use std::{env, net::SocketAddr};

/// Default TCP port the auth service listens on.
const DEFAULT_PORT: u16 = 8081;
/// Default session lifetime, expressed in hours.
const DEFAULT_SESSION_TTL_HOURS: i64 = 12;
/// Hard upper bound for the session lifetime (seven days).
const MAX_SESSION_TTL_HOURS: i64 = 168;
/// Default maximum number of pooled PostgreSQL connections.
const DEFAULT_DB_POOL_SIZE: u32 = 10;
/// Seconds to wait for a pooled connection before giving up.
const DB_ACQUIRE_TIMEOUT_SECS: u64 = 5;

/// Errors raised while resolving configuration.
#[derive(Debug)]
pub enum ConfigError {
    /// A mandatory environment variable was not provided.
    Missing(&'static str),
    /// A provided value could not be parsed into the expected type.
    Invalid(&'static str),
}

impl std::fmt::Display for ConfigError {
    /// Renders a human readable description for logging.
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Missing(name) => {
                write!(formatter, "missing required environment variable: {name}")
            }
            Self::Invalid(name) => {
                write!(formatter, "invalid value for environment variable: {name}")
            }
        }
    }
}

impl std::error::Error for ConfigError {}

/// Fully resolved configuration for the auth service.
#[derive(Debug, Clone)]
pub struct Config {
    /// PostgreSQL connection string, for example `postgres://user:pass@host/db`.
    pub database_url: String,
    /// Whether the session cookie must carry the `Secure` attribute.
    pub cookie_secure: bool,
    /// Session lifetime in hours, clamped to `1..=MAX_SESSION_TTL_HOURS`.
    pub session_ttl_hours: i64,
    /// Socket address the HTTP listener binds to.
    pub bind_addr: SocketAddr,
    /// Maximum number of connections kept in the PostgreSQL pool.
    pub db_pool_size: u32,
    /// Seconds to wait for a pooled connection before failing a request.
    pub db_acquire_timeout_secs: u64,
    /// PostgreSQL SSL mode (`require`, `prefer`, `disable`). Supabase requires `require`.
    pub db_ssl_mode: String,
}

impl Config {
    /// Builds the configuration from the current process environment.
    ///
    /// Returns [`ConfigError`] when `DATABASE_URL` is absent or when an
    /// optional variable holds a value that cannot be parsed.
    pub fn from_env() -> Result<Self, ConfigError> {
        let database_url =
            env::var("DATABASE_URL").map_err(|_| ConfigError::Missing("DATABASE_URL"))?;

        let cookie_secure = env::var("COOKIE_SECURE")
            .map(|value| value.eq_ignore_ascii_case("true"))
            .unwrap_or(true);

        let session_ttl_hours = match env::var("SESSION_TTL_HOURS") {
            Ok(raw) => raw
                .parse::<i64>()
                .map_err(|_| ConfigError::Invalid("SESSION_TTL_HOURS"))?
                .clamp(1, MAX_SESSION_TTL_HOURS),
            Err(_) => DEFAULT_SESSION_TTL_HOURS,
        };

        let port = match env::var("PORT") {
            Ok(raw) => raw
                .parse::<u16>()
                .map_err(|_| ConfigError::Invalid("PORT"))?,
            Err(_) => DEFAULT_PORT,
        };

        let db_pool_size = match env::var("DB_POOL_SIZE") {
            Ok(raw) => raw
                .parse::<u32>()
                .map_err(|_| ConfigError::Invalid("DB_POOL_SIZE"))?,
            Err(_) => DEFAULT_DB_POOL_SIZE,
        };

        let db_ssl_mode = env::var("DB_SSL_MODE").unwrap_or_else(|_| "require".to_string());

        Ok(Self {
            database_url,
            cookie_secure,
            session_ttl_hours,
            bind_addr: SocketAddr::from(([0, 0, 0, 0], port)),
            db_pool_size,
            db_acquire_timeout_secs: DB_ACQUIRE_TIMEOUT_SECS,
            db_ssl_mode,
        })
    }
}
