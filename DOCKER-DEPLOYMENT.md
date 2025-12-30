# WhisperX Docker Deployment Guide

This guide explains how to build, run, and publish the WhisperX transcription app using Docker.

## Prerequisites

- Docker installed ([Get Docker](https://docs.docker.com/get-docker/))
- Docker Compose installed (included with Docker Desktop)
- Docker Hub account (for publishing)

## Quick Start

### Option 1: Using Docker Compose (Recommended)

```bash
# Start the application with Ollama
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down
```

The app will be available at http://localhost:3000

### Option 2: Using Docker Only

```bash
# Build the image
docker build -t whisperx-app .

# Run the container
docker run -d \
  -p 3000:3000 \
  -v $(pwd)/uploads:/app/uploads \
  -v $(pwd)/app.db:/app/app.db \
  --name whisperx-transcription \
  whisperx-app
```

**Note:** When using Docker only, you need to run Ollama separately for AI features.

## Publishing to Docker Hub

### 1. Build the Image

```bash
# Build for your platform
docker build -t your-dockerhub-username/whisperx-app:latest .

# Build for multiple platforms (recommended)
docker buildx create --use
docker buildx build --platform linux/amd64,linux/arm64 \
  -t your-dockerhub-username/whisperx-app:latest \
  --push .
```

### 2. Login to Docker Hub

```bash
docker login
```

### 3. Tag the Image

```bash
# Tag with version
docker tag your-dockerhub-username/whisperx-app:latest \
  your-dockerhub-username/whisperx-app:v1.0.0

# Tag as latest
docker tag your-dockerhub-username/whisperx-app:latest \
  your-dockerhub-username/whisperx-app:latest
```

### 4. Push to Docker Hub

```bash
# Push versioned tag
docker push your-dockerhub-username/whisperx-app:v1.0.0

# Push latest tag
docker push your-dockerhub-username/whisperx-app:latest
```

## Example Publishing Commands

```bash
# Replace 'yourusername' with your Docker Hub username

# Build and push
docker buildx build --platform linux/amd64,linux/arm64 \
  -t yourusername/whisperx-app:latest \
  -t yourusername/whisperx-app:v1.0.0 \
  --push .
```

## Using the Published Image

Once published, users can run your app with:

```bash
# Pull and run
docker pull yourusername/whisperx-app:latest

docker run -d \
  -p 3000:3000 \
  -v whisperx-uploads:/app/uploads \
  -v whisperx-db:/app/app.db \
  --name whisperx-transcription \
  yourusername/whisperx-app:latest
```

Or update the docker-compose.yml:

```yaml
services:
  whisperx-app:
    image: yourusername/whisperx-app:latest  # Use published image
    # ... rest of configuration
```

## Volume Management

The application uses volumes for data persistence:

- `/app/uploads` - Stores uploaded videos and transcripts
- `/app/app.db` - SQLite database

### Backup Data

```bash
# Backup uploads
docker cp whisperx-transcription:/app/uploads ./backup-uploads

# Backup database
docker cp whisperx-transcription:/app/app.db ./backup-app.db
```

### Restore Data

```bash
# Restore uploads
docker cp ./backup-uploads whisperx-transcription:/app/uploads

# Restore database
docker cp ./backup-app.db whisperx-transcription:/app/app.db
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| NODE_ENV | production | Node environment |
| PORT | 3000 | Application port |

## Resource Requirements

### Minimum Requirements
- CPU: 2 cores
- RAM: 4GB
- Storage: 20GB

### Recommended Requirements
- CPU: 4 cores
- RAM: 8GB (for better Ollama performance)
- Storage: 50GB+

## Troubleshooting

### Check Container Logs

```bash
# Docker Compose
docker-compose logs whisperx-app
docker-compose logs ollama

# Docker
docker logs whisperx-transcription
```

### Enter Container Shell

```bash
# Docker Compose
docker-compose exec whisperx-app bash

# Docker
docker exec -it whisperx-transcription bash
```

### Verify Ollama Connection

```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Test from within the app container
docker exec whisperx-transcription curl http://ollama:11434/api/tags
```

### Clean Up

```bash
# Remove containers and volumes
docker-compose down -v

# Remove images
docker rmi your-dockerhub-username/whisperx-app:latest

# Clean up unused Docker resources
docker system prune -a
```

## Security Considerations

1. **Don't include secrets in the image**: Use environment variables or Docker secrets
2. **Run as non-root user**: Consider adding a non-root user to the Dockerfile
3. **Keep base images updated**: Regularly rebuild with latest base images
4. **Scan for vulnerabilities**: Use `docker scan` before publishing

```bash
# Scan image for vulnerabilities
docker scan your-dockerhub-username/whisperx-app:latest
```

## Making the Repository Public on Docker Hub

1. Go to https://hub.docker.com/
2. Navigate to your repository
3. Click "Settings"
4. Under "Visibility", select "Public"
5. Click "Save"

## Example Complete Workflow

```bash
# 1. Build the image
docker buildx build --platform linux/amd64,linux/arm64 \
  -t yourusername/whisperx-app:v1.0.0 \
  -t yourusername/whisperx-app:latest \
  --push .

# 2. Update docker-compose.yml to use the published image
# Edit docker-compose.yml and change:
#   build: .
# to:
#   image: yourusername/whisperx-app:latest

# 3. Test the published image
docker-compose pull
docker-compose up -d

# 4. Share the docker-compose.yml with users
```

## Support

For issues and questions:
- GitHub Issues: [Your repo URL]
- Docker Hub: https://hub.docker.com/r/yourusername/whisperx-app
