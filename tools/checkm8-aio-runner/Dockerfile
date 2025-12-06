# AEGIS checkm8-aio Forensics Runner
FROM python:3.11-slim

RUN apt-get update && apt-get install -y \
    git \
    usbmuxd \
    libusb-1.0-0 \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Placeholder: user must install checkm8-aio or mount it in at runtime
RUN mkdir -p /opt/checkm8-aio /out
WORKDIR /opt/checkm8-aio

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]


