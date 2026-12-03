# Build stage
FROM golang:1.21-alpine AS builder
WORKDIR /build

# Install build dependencies
RUN apk add --no-cache git gcc musl-dev

# Copy go.mod and go.sum first for layer caching
COPY services/vps-manager/go.mod ./
RUN go mod download

# Copy source code
COPY services/vps-manager/ ./

# Build the binary
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o vps-manager ./cmd/vpsmgr/

# Runtime stage
FROM alpine:3.18
RUN apk add --no-cache ca-certificates
WORKDIR /app
COPY --from=builder /build/vps-manager /usr/local/bin/vps-manager

EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/vps-manager"]
