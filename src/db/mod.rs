//! PostgreSQL persistence layer.
//!
//! Each submodule owns a single table so query changes stay localised.

pub mod sessions;
pub mod users;

/// PostgreSQL error code raised when a unique constraint is violated.
const UNIQUE_VIOLATION_CODE: &str = "23505";

/// Returns `true` when the error is a unique constraint violation.
///
/// Used to translate duplicate email inserts into a `409 Conflict` response.
pub fn is_unique_violation(error: &sqlx::Error) -> bool {
    match error {
        sqlx::Error::Database(database_error) => {
            database_error.code().as_deref() == Some(UNIQUE_VIOLATION_CODE)
        }
        _ => false,
    }
}
