//! Request and response data transfer objects for the auth API.

use serde::{Deserialize, Serialize};
use uuid::Uuid;

/// Payload accepted by `POST /auth/signup`.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct SignupInput {
    /// Raw email address supplied by the client; normalised before storage.
    pub email: String,
    /// Display name shown in the dashboard.
    pub name: String,
    /// Plain text password, hashed with Argon2id before persistence.
    pub password: String,
}

/// Payload accepted by `POST /auth/login`.
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct LoginInput {
    /// Raw email address supplied by the client.
    pub email: String,
    /// Plain text password compared against the stored Argon2id hash.
    pub password: String,
}

/// Public user representation returned to clients.
#[derive(Serialize)]
pub struct UserView {
    /// Stable user identifier.
    pub id: Uuid,
    /// Normalised email address.
    pub email: String,
    /// Display name chosen at signup.
    pub name: String,
}

/// Database row backing a user record.
#[derive(sqlx::FromRow)]
pub struct UserRow {
    /// Primary key of the `users` table.
    pub id: Uuid,
    /// Normalised, unique email address.
    pub email: String,
    /// Display name stored in the `display_name` column.
    pub display_name: String,
    /// Argon2id password hash; never returned to clients.
    pub password_hash: String,
}

impl From<UserRow> for UserView {
    /// Converts a database row into the public representation.
    fn from(row: UserRow) -> Self {
        Self {
            id: row.id,
            email: row.email,
            name: row.display_name,
        }
    }
}
