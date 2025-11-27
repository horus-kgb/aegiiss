# AEGIS SQLMap Runner Docker Image
# Builds SQLMap from source
FROM python:3.11-slim

# Install dependencies
RUN apt-get update && apt-get install -y \
    git \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Clone and install SQLMap
RUN git clone --depth 1 https://github.com/sqlmapproject/sqlmap.git /opt/sqlmap

# Create output directory
RUN mkdir -p /out

# Set working directory
WORKDIR /opt/sqlmap

# Entrypoint handles parameter parsing and execution
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]

