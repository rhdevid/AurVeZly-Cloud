//! Input validation helpers shared by the auth handlers.

/// Maximum accepted email length, matching the RFC 5321 practical limit.
const MAX_EMAIL_LEN: usize = 254;
/// Maximum accepted display name length in characters.
const MAX_NAME_CHARS: usize = 80;
/// Minimum accepted password length in characters.
const MIN_PASSWORD_CHARS: usize = 12;
/// Maximum accepted password length in characters.
const MAX_PASSWORD_CHARS: usize = 128;

/// Normalises and validates an email address.
///
/// Returns `None` when the value is too long, contains whitespace, or does not
/// look like `local@domain.tld`. The returned value is trimmed and lowercased.
pub fn normalize_email(value: &str) -> Option<String> {
    let email = value.trim().to_lowercase();
    if email.len() > MAX_EMAIL_LEN || email.chars().any(char::is_whitespace) {
        return None;
    }
    let mut parts = email.split('@');
    let local = parts.next()?;
    let domain = parts.next()?;
    if parts.next().is_some()
        || local.is_empty()
        || !domain.contains('.')
        || domain.starts_with('.')
        || domain.ends_with('.')
    {
        return None;
    }
    Some(email)
}

/// Validates the display name and password pair for a signup request.
///
/// Returns `true` only when the trimmed name is non-empty and within bounds and
/// the password length sits inside the accepted range.
pub fn is_valid_signup_credentials(name: &str, password: &str) -> bool {
    let trimmed = name.trim();
    let name_len = trimmed.chars().count();
    let password_len = password.chars().count();
    !trimmed.is_empty()
        && name_len <= MAX_NAME_CHARS
        && (MIN_PASSWORD_CHARS..=MAX_PASSWORD_CHARS).contains(&password_len)
}
