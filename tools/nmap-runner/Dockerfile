# AEGIS Nmap Runner Docker Image
# Provides isolated Nmap execution environment for security scanning
FROM alpine:latest

# Install Nmap and required dependencies
RUN apk update && apk add --no-cache \
    nmap \
    nmap-scripts \
    bash \
    jq \
    && rm -rf /var/cache/apk/*

# Create output directory
RUN mkdir -p /out

# Set working directory
WORKDIR /out

# Entrypoint script that reads parameters from environment variables
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]

