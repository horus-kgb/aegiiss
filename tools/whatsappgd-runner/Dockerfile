# AEGIS WhatsAppGDExtractor Forensics Runner
FROM python:3.11-slim

RUN apt-get update && apt-get install -y \
    git \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Placeholder: user should install WhatsAppGDExtractor or mount it into the image
RUN mkdir -p /opt/WhatsAppGDExtractor /out
WORKDIR /opt/WhatsAppGDExtractor

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]


