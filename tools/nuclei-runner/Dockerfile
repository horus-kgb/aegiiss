# AEGIS Nuclei Runner Docker Image
# Uses official ProjectDiscovery Nuclei image
FROM projectdiscovery/nuclei:latest

# Create output directory
RUN mkdir -p /out

# Set working directory
WORKDIR /out

# Entrypoint handles parameter parsing and execution
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]

