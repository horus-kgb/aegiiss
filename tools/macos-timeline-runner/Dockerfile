# AEGIS macOSTimeline Forensics Runner
FROM python:3.11-slim

RUN apt-get update && apt-get install -y \
    git \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Placeholder: user should install macOSTimeline (or equivalent) into this image
RUN mkdir -p /opt/macostimeline /out
WORKDIR /opt/macostimeline

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]


