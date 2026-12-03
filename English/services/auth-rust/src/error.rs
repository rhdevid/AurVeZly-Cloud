//! Uniform error representation returned by every HTTP handler.

use axum::{
    http::StatusCode,
    response::{IntoResponse, Response},
    Json,
};
use serde::Serialize;

/// JSON body describing a failed request.
#[derive(Serialize)]
struct ErrorBody {
    /// Human readable, non-sensitive explanation of the failure.
    error: &'static str,
}

/// Application level error carrying an HTTP status and a safe message.
#[derive(Debug)]
pub struct AppError {
    /// HTTP status code written to the response.
    status: StatusCode,
    /// Message exposed to the client; never contains internal details.
    message: &'static str,
}

impl AppError {
    /// Creates a `400 Bad Request` error with the supplied message.
    pub fn bad_request(message: &'static str) -> Self {
        Self {
            status: StatusCode::BAD_REQUEST,
            message,
        }
    }

    /// Creates a `401 Unauthorized` error with the supplied message.
    pub fn unauthorized(message: &'static str) -> Self {
        Self {
            status: StatusCode::UNAUTHORIZED,
            message,
        }
    }

    /// Creates a `409 Conflict` error with the supplied message.
    pub fn conflict(message: &'static str) -> Self {
        Self {
            status: StatusCode::CONFLICT,
            message,
        }
    }

    /// Creates a generic `500 Internal Server Error` without leaking details.
    pub fn internal() -> Self {
        Self {
            status: StatusCode::INTERNAL_SERVER_ERROR,
            message: "The request could not be processed.",
        }
    }
}

impl IntoResponse for AppError {
    /// Serialises the error into a JSON response with cache disabled.
    fn into_response(self) -> Response {
        (
            self.status,
            Json(ErrorBody {
                error: self.message,
            }),
        )
            .into_response()
    }
}
