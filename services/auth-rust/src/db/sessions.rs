//! Queries against the `auth_sessions` table.

use sqlx::PgPool;
use time::OffsetDateTime;
use uuid::Uuid;

/// Persists a new session row keyed by the SHA-256 digest of the token.
///
/// The raw token is never stored; only `token_hash` reaches the database.
pub async fn insert_session(
    pool: &PgPool,
    id: Uuid,
    user_id: Uuid,
    token_hash: &str,
    expires_at: OffsetDateTime,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        "INSERT INTO auth_sessions (id, user_id, token_hash, expires_at) \
         VALUES ($1, $2, $3, $4)",
    )
    .bind(id)
    .bind(user_id)
    .bind(token_hash)
    .bind(expires_at)
    .execute(pool)
    .await
    .map(|_| ())
}

/// Deletes the session matching a token digest, revoking it immediately.
pub async fn delete_session(pool: &PgPool, token_hash: &str) -> Result<(), sqlx::Error> {
    sqlx::query("DELETE FROM auth_sessions WHERE token_hash = $1")
        .bind(token_hash)
        .execute(pool)
        .await
        .map(|_| ())
}
