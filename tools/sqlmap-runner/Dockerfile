# AEGIS SQLMap Runner Docker Image
# Uses official SQLMap project image
FROM sqlmapproject/sqlmap:latest

# Create output directory
RUN mkdir -p /out

# Set working directory
WORKDIR /out

# Entrypoint handles parameter parsing and execution
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]

