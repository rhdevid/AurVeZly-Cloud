//! Queries against the `users` table.

use sqlx::PgPool;
use uuid::Uuid;

use crate::models::UserRow;

/// Inserts a new user and returns the persisted row.
///
/// The caller is responsible for hashing the password beforehand. A duplicate
/// email surfaces as a unique violation that callers map to `409 Conflict`.
pub async fn insert_user(
    pool: &PgPool,
    id: Uuid,
    email: &str,
    display_name: &str,
    password_hash: &str,
) -> Result<UserRow, sqlx::Error> {
    sqlx::query_as::<_, UserRow>(
        "INSERT INTO users (id, email, display_name, password_hash) \
         VALUES ($1, $2, $3, $4) \
         RETURNING id, email, display_name, password_hash",
    )
    .bind(id)
    .bind(email)
    .bind(display_name)
    .bind(password_hash)
    .fetch_one(pool)
    .await
}

/// Looks up a user by case-insensitive email address.
pub async fn find_user_by_email(
    pool: &PgPool,
    email: &str,
) -> Result<Option<UserRow>, sqlx::Error> {
    sqlx::query_as::<_, UserRow>(
        "SELECT id, email, display_name, password_hash \
         FROM users WHERE lower(email) = $1",
    )
    .bind(email)
    .fetch_optional(pool)
    .await
}

/// Resolves the user owning a non-expired session token digest.
pub async fn find_user_by_session_token(
    pool: &PgPool,
    token_hash: &str,
) -> Result<Option<UserRow>, sqlx::Error> {
    sqlx::query_as::<_, UserRow>(
        "SELECT u.id, u.email, u.display_name, u.password_hash \
         FROM auth_sessions s \
         JOIN users u ON u.id = s.user_id \
         WHERE s.token_hash = $1 AND s.expires_at > now()",
    )
    .bind(token_hash)
    .fetch_optional(pool)
    .await
}
