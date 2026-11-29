//! HTTP route handlers grouped by concern.

pub mod auth;
pub mod health;

use std::sync::Arc;

use axum::{
    routing::{get, post},
    Router,
};

use crate::state::AppState;

/// Builds the complete auth router with every public endpoint mounted.
pub fn router(state: Arc<AppState>) -> Router {
    Router::new()
        .route("/healthz", get(health::health))
        .route("/auth/signup", post(auth::signup))
        .route("/auth/login", post(auth::login))
        .route("/auth/me", get(auth::current_user))
        .route("/auth/logout", post(auth::logout))
        .with_state(state)
}
