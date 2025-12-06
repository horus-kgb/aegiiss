# AEGIS pymobiledevice3 Forensics Runner
FROM python:3.11-slim

RUN apt-get update && apt-get install -y \
    libimobiledevice6 \
    libimobiledevice-utils \
    usbmuxd \
    jq \
    && rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir pymobiledevice3

RUN mkdir -p /out
WORKDIR /out

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]


