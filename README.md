# AuraVeZly Auth (ARM64 musl)

Rust/Axum authentication service for AuraVeZly Cloud, cross-compiled via GitHub Actions for **aarch64-unknown-linux-musl**.

## Build artifact

Download the latest binary from the **Releases** tab:
- `aurvezly-auth` — statically linked ARM64 musl binary

## Run on HP Tecno Spark (ARM64 Android/Linux)

```bash
# Make executable
chmod +x aurvezly-auth

# Set environment variables
export DATABASE_URL="postgres://user:pass@host:5432/db"
export COOKIE_SECURE="true"
export SESSION_TTL_HOURS="12"

# Run
./aurvezly-auth
```

Service listens on port **8081**.

## GitHub Actions

Every push to `main` triggers a cross-compile build and creates a GitHub Release with the ARM64 musl binary.
