//! Authentication endpoints: signup, login, session inspection, and logout.

use std::sync::Arc;

use axum::{
    extract::State,
    http::{header, HeaderMap, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use time::OffsetDateTime;
use uuid::Uuid;

use crate::{
    db::{self, sessions, users},
    error::AppError,
    models::{LoginInput, SignupInput, UserView},
    security,
    state::AppState,
    validation,
};

/// Registers a new account and immediately issues a session cookie.
///
/// Returns `201 Created` with the public user profile on success,
/// `400 Bad Request` for invalid input, and `409 Conflict` when the email is
/// already registered.
pub async fn signup(
    State(state): State<Arc<AppState>>,
    Json(input): Json<SignupInput>,
) -> Result<Response, AppError> {
    let email = validation::normalize_email(&input.email)
        .ok_or_else(|| AppError::bad_request("Email or password is invalid."))?;

    if !validation::is_valid_signup_credentials(&input.name, &input.password) {
        return Err(AppError::bad_request(
            "Name or password does not meet the requirements.",
        ));
    }

    let password_hash = security::hash_password(&input.password).ok_or_else(AppError::internal)?;
    let user_id = Uuid::new_v4();

    let user = users::insert_user(
        &state.db,
        user_id,
        &email,
        input.name.trim(),
        &password_hash,
    )
    .await
    .map_err(|error| {
        if db::is_unique_violation(&error) {
            AppError::conflict("An account cannot be created with the supplied data.")
        } else {
            AppError::internal()
        }
    })?;

    let mut response = (StatusCode::CREATED, Json(UserView::from(user))).into_response();
    attach_session(&state, user_id, response.headers_mut()).await?;
    Ok(response)
}

/// Authenticates an existing account and rotates the session cookie.
///
/// Always answers `401 Unauthorized` with a generic message so the endpoint
/// cannot be used to enumerate registered email addresses.
pub async fn login(
    State(state): State<Arc<AppState>>,
    Json(input): Json<LoginInput>,
) -> Result<Response, AppError> {
    let email = validation::normalize_email(&input.email)
        .ok_or_else(|| AppError::unauthorized("Email or password is incorrect."))?;

    let user = users::find_user_by_email(&state.db, &email)
        .await
        .map_err(|_| AppError::internal())?
        .ok_or_else(|| AppError::unauthorized("Email or password is incorrect."))?;

    if !security::verify_password(&input.password, &user.password_hash) {
        return Err(AppError::unauthorized("Email or password is incorrect."));
    }

    let user_id = user.id;
    let mut response = Json(UserView::from(user)).into_response();
    attach_session(&state, user_id, response.headers_mut()).await?;
    Ok(response)
}

/// Returns the profile bound to the current session cookie.
///
/// Responds `401 Unauthorized` when the cookie is missing, malformed, or
/// expired.
pub async fn current_user(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
) -> Result<Json<UserView>, AppError> {
    let token = session_token_from_headers(&headers)
        .ok_or_else(|| AppError::unauthorized("The session is not valid."))?;

    let user = users::find_user_by_session_token(&state.db, &security::hash_session_token(token))
        .await
        .map_err(|_| AppError::internal())?
        .ok_or_else(|| AppError::unauthorized("The session is not valid."))?;

    Ok(Json(UserView::from(user)))
}

/// Revokes the current session and clears the cookie.
///
/// Always answers `200 OK` so repeated logout calls stay idempotent.
pub async fn logout(State(state): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    if let Some(token) = session_token_from_headers(&headers) {
        let _ = sessions::delete_session(&state.db, &security::hash_session_token(token)).await;
    }

    let mut response = (StatusCode::OK, Json(serde_json::json!({ "ok": true }))).into_response();
    if let Ok(cookie) = HeaderValue::from_str(&security::clear_session_cookie(state.cookie_secure))
    {
        response.headers_mut().append(header::SET_COOKIE, cookie);
    }
    response
}

/// Creates a session row and appends the `Set-Cookie` header to the response.
async fn attach_session(
    state: &AppState,
    user_id: Uuid,
    headers: &mut HeaderMap,
) -> Result<(), AppError> {
    let token = security::random_session_token();
    let expires_at = OffsetDateTime::now_utc() + time::Duration::hours(state.session_ttl_hours);

    sessions::insert_session(
        &state.db,
        Uuid::new_v4(),
        user_id,
        &security::hash_session_token(&token),
        expires_at,
    )
    .await
    .map_err(|_| AppError::internal())?;

    let cookie = security::session_cookie(&token, state.cookie_secure, state.session_ttl_hours);
    let value = HeaderValue::from_str(&cookie).map_err(|_| AppError::internal())?;
    headers.append(header::SET_COOKIE, value);
    Ok(())
}

/// Reads and validates the session token from the request `Cookie` header.
fn session_token_from_headers(headers: &HeaderMap) -> Option<&str> {
    headers
        .get(header::COOKIE)
        .and_then(|value| value.to_str().ok())
        .and_then(security::extract_session_token)
}
