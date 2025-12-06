# AEGIS Forensic Engine API

REST API for the AEGIS Forensic Engine with OpenAPI 3.1 specification.

## Features

- **OpenAPI 3.1 Spec**: Complete API documentation in `openapi.yaml`
- **FastAPI Implementation**: Production-ready FastAPI server
- **Correlation ID Tracking**: Request/response correlation IDs for audit trails
- **Error Handling**: Comprehensive error responses with correlation IDs
- **CORS Support**: Configurable CORS middleware
- **Health Checks**: `/health` endpoint for monitoring

## Quick Start

### Install Dependencies

```bash
pip install fastapi uvicorn pyyaml pydantic
```

### Run the Server

```bash
# From project root
python -m aegis.modules.forensics.api.server

# Or with uvicorn directly
uvicorn aegis.modules.forensics.api.server:app --host 0.0.0.0 --port 8000 --reload
```

### View API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## API Endpoints

### Health
- `GET /health` - Health check

### iOS Forensics
- `POST /ios/checkm8` - Run checkm8-aio exploit
- `POST /ios/pymobiledevice3` - Extract device information

### WhatsApp Forensics
- `POST /whatsapp/extract` - Extract WhatsApp backup

### macOS Forensics
- `POST /macos/chainbreaker` - Extract macOS Keychain data
- `POST /macos/timeline` - Generate macOS timeline from KnowledgeC

## Example Request

```bash
curl -X POST http://localhost:8000/api/forensics/ios/pymobiledevice3 \
  -H "Content-Type: application/json" \
  -H "X-Correlation-ID: req-abc123" \
  -d '{
    "device_id": "00008030-001A4D8A1E38802E"
  }'
```

## Example Response

```json
{
  "correlation_id": "req-abc123",
  "tool": "pymobiledevice3",
  "target": "00008030-001A4D8A1E38802E",
  "returncode": 0,
  "stdout": "Device information extracted...",
  "stderr": "",
  "evidence_archive": "/forensics/evidence_req-abc123.tar.gz",
  "sha256": "a1b2c3d4e5f6...",
  "started_at": "2025-12-02T12:00:00Z",
  "completed_at": "2025-12-02T12:05:00Z"
}
```

## Integration with Runner

The Forensic Engine API can be integrated with the AEGIS Tool Runner by:

1. Creating Docker images that call the API endpoints
2. Adding API endpoints to the runner's tool execution flow
3. Using the API directly from the frontend for real-time forensics

## Configuration

Set environment variables:
- `FORENSIC_ROOT`: Root directory for evidence archives (default: `/var/lib/aegis/forensics`)
- `LOG_LEVEL`: Logging level (default: `INFO`)

