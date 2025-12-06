# AEGIS chainbreaker Forensics Runner
FROM python:3.11-slim

RUN apt-get update && apt-get install -y \
    git \
    jq \
    && rm -rf /var/lib/apt/lists/*

# Install Chainbreaker from the official GitHub repository
RUN git clone --depth 1 https://github.com/n0fate/chainbreaker.git /opt/chainbreaker-src \
    && pip install --no-cache-dir -r /opt/chainbreaker-src/requirements.txt \
    && pip install --no-cache-dir /opt/chainbreaker-src

RUN mkdir -p /out
WORKDIR /out

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]


