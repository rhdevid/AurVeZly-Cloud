//! Cryptographic helpers for password hashing and session token handling.

use argon2::{
    password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use rand::{rngs::OsRng, RngCore};
use sha2::{Digest, Sha256};

/// Number of random bytes used for a session token (256 bits of entropy).
const SESSION_TOKEN_BYTES: usize = 32;
/// Expected length of a hex encoded session token.
pub const SESSION_TOKEN_HEX_LEN: usize = SESSION_TOKEN_BYTES * 2;
/// Name of the cookie carrying the session token.
pub const SESSION_COOKIE_NAME: &str = "avz_session";

/// Hashes a plain text password with Argon2id and a random salt.
///
/// Returns `None` when the hashing routine fails, which callers translate into
/// a generic internal error.
pub fn hash_password(password: &str) -> Option<String> {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(password.as_bytes(), &salt)
        .ok()
        .map(|hash| hash.to_string())
}

/// Verifies a plain text password against a stored Argon2id hash.
///
/// Returns `false` for malformed hashes so callers can answer with a generic
/// invalid-credentials response.
pub fn verify_password(password: &str, stored_hash: &str) -> bool {
    match PasswordHash::new(stored_hash) {
        Ok(parsed) => Argon2::default()
            .verify_password(password.as_bytes(), &parsed)
            .is_ok(),
        Err(_) => false,
    }
}

/// Generates a cryptographically random session token encoded as lowercase hex.
pub fn random_session_token() -> String {
    let mut bytes = [0u8; SESSION_TOKEN_BYTES];
    OsRng.fill_bytes(&mut bytes);
    hex::encode(bytes)
}

/// Computes the SHA-256 digest of a session token.
///
/// Only this digest is persisted, so a database leak does not expose usable
/// session tokens.
pub fn hash_session_token(token: &str) -> String {
    hex::encode(Sha256::digest(token.as_bytes()))
}

/// Checks that a token looks like a hex encoded session token of the right size.
pub fn is_well_formed_token(token: &str) -> bool {
    token.len() == SESSION_TOKEN_HEX_LEN && token.bytes().all(|byte| byte.is_ascii_hexdigit())
}

/// Builds the `Set-Cookie` value that stores a freshly issued session token.
pub fn session_cookie(token: &str, cookie_secure: bool, ttl_hours: i64) -> String {
    let max_age = ttl_hours.saturating_mul(3600);
    let secure = if cookie_secure { "; Secure" } else { "" };
    format!(
        "{SESSION_COOKIE_NAME}={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={max_age}{secure}"
    )
}

/// Builds the `Set-Cookie` value that clears the session cookie on logout.
pub fn clear_session_cookie(cookie_secure: bool) -> String {
    let secure = if cookie_secure { "; Secure" } else { "" };
    format!("{SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0{secure}")
}

/// Extracts the session token from a raw `Cookie` header value.
///
/// Returns `None` when the cookie is absent or the token is malformed.
pub fn extract_session_token(cookie_header: &str) -> Option<&str> {
    cookie_header
        .split(';')
        .find_map(|part| part.trim().strip_prefix("avz_session="))
        .filter(|token| is_well_formed_token(token))
}
