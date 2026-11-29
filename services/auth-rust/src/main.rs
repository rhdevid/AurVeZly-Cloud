use argon2::{password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString}, Argon2};
use axum::{extract::{Request, State}, http::{header, HeaderMap, HeaderValue, StatusCode}, middleware::{self, Next}, response::{IntoResponse, Response}, routing::{get, post}, Json, Router};
use rand::{rngs::OsRng, RngCore};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use sqlx::{postgres::PgPoolOptions, PgPool};
use std::{env, net::SocketAddr, sync::Arc, time::Duration};
use time::{format_description::well_known::Rfc3339, OffsetDateTime};
use tower_http::{limit::RequestBodyLimitLayer, trace::TraceLayer};
use uuid::Uuid;

#[derive(Clone)]
struct AppState { db: PgPool, cookie_secure: bool, ttl_hours: i64 }
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct SignupInput { email: String, name: String, password: String }
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct LoginInput { email: String, password: String }
#[derive(Serialize)]
struct UserView { id: Uuid, email: String, name: String }
#[derive(Serialize)]
struct ErrorView { error: &'static str }
#[derive(sqlx::FromRow)]
struct UserRow { id: Uuid, email: String, display_name: String, password_hash: String }

fn error(status: StatusCode, message: &'static str) -> Response {
    (status, Json(ErrorView { error: message })).into_response()
}
fn normalize_email(value: &str) -> Option<String> {
    let email = value.trim().to_lowercase();
    if email.len() > 254 || email.chars().any(char::is_whitespace) { return None; }
    let mut parts = email.split('@');
    let local = parts.next()?;
    let domain = parts.next()?;
    if parts.next().is_some() || local.is_empty() || !domain.contains('.') || domain.starts_with('.') || domain.ends_with('.') { return None; }
    Some(email)
}
fn hash_token(token: &str) -> String { hex::encode(Sha256::digest(token.as_bytes())) }
fn session_cookie(token: &str, state: &AppState) -> String {
    let max_age = state.ttl_hours.saturating_mul(3600);
    let secure = if state.cookie_secure { "; Secure" } else { "" };
    format!("avz_session={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={max_age}{secure}")
}
fn clear_cookie(state: &AppState) -> String {
    let secure = if state.cookie_secure { "; Secure" } else { "" };
    format!("avz_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0{secure}")
}
fn random_token() -> String {
    let mut bytes = [0u8; 32];
    OsRng.fill_bytes(&mut bytes);
    hex::encode(bytes)
}
async fn issue_session(state: &AppState, user_id: Uuid, headers: &mut HeaderMap) -> Result<(), sqlx::Error> {
    let token = random_token();
    let expires_at = OffsetDateTime::now_utc() + time::Duration::hours(state.ttl_hours);
    sqlx::query("INSERT INTO auth_sessions (id, user_id, token_hash, expires_at) VALUES ($1, $2, $3, $4)")
        .bind(Uuid::new_v4()).bind(user_id).bind(hash_token(&token)).bind(expires_at).execute(&state.db).await?;
    if let Ok(value) = HeaderValue::from_str(&session_cookie(&token, state)) { headers.append(header::SET_COOKIE, value); }
    Ok(())
}
async fn health(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    match sqlx::query_scalar::<_, i32>("SELECT 1").fetch_one(&state.db).await {
        Ok(_) => (StatusCode::OK, Json(serde_json::json!({"status":"ok","service":"aurvezly-auth"}))),
        Err(_) => (StatusCode::SERVICE_UNAVAILABLE, Json(serde_json::json!({"status":"unavailable"}))),
    }
}
async fn signup(State(state): State<Arc<AppState>>, Json(input): Json<SignupInput>) -> Response {
    let Some(email) = normalize_email(&input.email) else { return error(StatusCode::BAD_REQUEST, "Email atau password tidak valid."); };
    let name = input.name.trim();
    if name.is_empty() || name.chars().count() > 80 || input.password.chars().count() < 12 || input.password.chars().count() > 128 {
        return error(StatusCode::BAD_REQUEST, "Nama atau password tidak memenuhi ketentuan.");
    }
    let salt = SaltString::generate(&mut OsRng);
    let password_hash = match Argon2::default().hash_password(input.password.as_bytes(), &salt) {
        Ok(v) => v.to_string(), Err(_) => return error(StatusCode::INTERNAL_SERVER_ERROR, "Permintaan tidak dapat diproses.")
    };
    let id = Uuid::new_v4();
    let row = sqlx::query_as::<_, UserRow>("INSERT INTO users (id,email,display_name,password_hash) VALUES ($1,$2,$3,$4) RETURNING id,email,display_name,password_hash")
        .bind(id).bind(&email).bind(name).bind(password_hash).fetch_one(&state.db).await;
    let user = match row {
        Ok(row) => row,
        Err(sqlx::Error::Database(db)) if db.code().as_deref() == Some("23505") => return error(StatusCode::CONFLICT, "Akun tidak dapat dibuat dengan data tersebut."),
        Err(_) => return error(StatusCode::INTERNAL_SERVER_ERROR, "Permintaan tidak dapat diproses.")
    };
    let mut headers = HeaderMap::new();
    if issue_session(&state, user.id, &mut headers).await.is_err() { return error(StatusCode::INTERNAL_SERVER_ERROR, "Permintaan tidak dapat diproses."); }
    let mut response = (StatusCode::CREATED, Json(UserView { id: user.id, email: user.email, name: user.display_name })).into_response();
    response.headers_mut().extend(headers);
    response
}
async fn login(State(state): State<Arc<AppState>>, Json(input): Json<LoginInput>) -> Response {
    let Some(email) = normalize_email(&input.email) else { return error(StatusCode::UNAUTHORIZED, "Email atau password salah."); };
    let user = sqlx::query_as::<_, UserRow>("SELECT id,email,display_name,password_hash FROM users WHERE lower(email) = $1")
        .bind(email).fetch_optional(&state.db).await;
    let Ok(Some(user)) = user else { return error(StatusCode::UNAUTHORIZED, "Email atau password salah."); };
    let parsed = match PasswordHash::new(&user.password_hash) { Ok(v) => v, Err(_) => return error(StatusCode::UNAUTHORIZED, "Email atau password salah.") };
    if Argon2::default().verify_password(input.password.as_bytes(), &parsed).is_err() { return error(StatusCode::UNAUTHORIZED, "Email atau password salah."); }
    let mut headers = HeaderMap::new();
    if issue_session(&state, user.id, &mut headers).await.is_err() { return error(StatusCode::INTERNAL_SERVER_ERROR, "Permintaan tidak dapat diproses."); }
    let mut response = Json(UserView { id: user.id, email: user.email, name: user.display_name }).into_response();
    response.headers_mut().extend(headers);
    response
}
async fn current_user(State(state): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    let token = headers.get(header::COOKIE).and_then(|v| v.to_str().ok()).and_then(|cookies| cookies.split(';').find_map(|part| part.trim().strip_prefix("avz_session=")));
    let Some(token) = token.filter(|v| v.len() == 64 && v.bytes().all(|b| b.is_ascii_hexdigit())) else { return error(StatusCode::UNAUTHORIZED, "Sesi tidak valid."); };
    let row = sqlx::query_as::<_, (Uuid, String, String)>("SELECT u.id,u.email,u.display_name FROM auth_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at > now()")
        .bind(hash_token(token)).fetch_optional(&state.db).await;
    match row {
        Ok(Some((id,email,name))) => Json(UserView { id,email,name }).into_response(),
        _ => error(StatusCode::UNAUTHORIZED, "Sesi tidak valid.")
    }
}
async fn logout(State(state): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    if let Some(token) = headers.get(header::COOKIE).and_then(|v| v.to_str().ok()).and_then(|cookies| cookies.split(';').find_map(|p| p.trim().strip_prefix("avz_session="))) {
        if token.len() == 64 && token.bytes().all(|b| b.is_ascii_hexdigit()) {
            let _ = sqlx::query("DELETE FROM auth_sessions WHERE token_hash=$1").bind(hash_token(token)).execute(&state.db).await;
        }
    }
    let mut response = (StatusCode::OK, Json(serde_json::json!({"ok":true}))).into_response();
    if let Ok(cookie) = HeaderValue::from_str(&clear_cookie(&state)) { response.headers_mut().append(header::SET_COOKIE, cookie); }
    response
}
async fn no_store(request: Request, next: Next) -> Response {
    let mut response = next.run(request).await;
    response.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    response.headers_mut().insert(header::X_CONTENT_TYPE_OPTIONS, HeaderValue::from_static("nosniff"));
    response
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::fmt().with_env_filter(env::var("RUST_LOG").unwrap_or_else(|_| "info".into())).init();
    let database_url = env::var("DATABASE_URL")?;
    let pool = PgPoolOptions::new().max_connections(10).acquire_timeout(Duration::from_secs(5)).connect(&database_url).await?;
    sqlx::migrate!().run(&pool).await?;
    let state = Arc::new(AppState { db: pool, cookie_secure: env::var("COOKIE_SECURE").unwrap_or_else(|_| "true".into()) == "true", ttl_hours: env::var("SESSION_TTL_HOURS").ok().and_then(|v| v.parse().ok()).filter(|v| *v > 0 && *v <= 168).unwrap_or(12) });
    let app = Router::new().route("/healthz", get(health)).route("/auth/signup", post(signup)).route("/auth/login", post(login)).route("/auth/me", get(current_user)).route("/auth/logout", post(logout)).layer(middleware::from_fn(no_store)).layer(RequestBodyLimitLayer::new(16 * 1024)).layer(TraceLayer::new_for_http()).with_state(state);
    let addr = SocketAddr::from(([0, 0, 0, 0], 8081));
    let listener = tokio::net::TcpListener::bind(addr).await?;
    tracing::info!("AurVeZly auth service listening on {addr}");
    axum::serve(listener, app).with_graceful_shutdown(async { let _ = tokio::signal::ctrl_c().await; }).await?;
    Ok(())
}
