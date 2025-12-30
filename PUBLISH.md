# Quick Publishing Guide to Docker Hub

## Step-by-Step Instructions

### 1. Create Docker Hub Account
Go to https://hub.docker.com and create a free account if you don't have one.

### 2. Login to Docker Hub
```bash
docker login
# Enter your Docker Hub username and password
```

### 3. Build the Docker Image
```bash
# Replace 'yourusername' with your Docker Hub username
docker build -t yourusername/whisperx-app:latest .
```

### 4. Tag the Image (Optional but Recommended)
```bash
# Tag with a version number
docker tag yourusername/whisperx-app:latest yourusername/whisperx-app:v1.0.0
```

### 5. Push to Docker Hub
```bash
# Push latest tag
docker push yourusername/whisperx-app:latest

# Push version tag
docker push yourusername/whisperx-app:v1.0.0
```

### 6. Make Repository Public
1. Go to https://hub.docker.com/repositories
2. Click on your repository (whisperx-app)
3. Go to Settings
4. Under "Visibility", change to "Public"
5. Click "Save"

## Example Complete Workflow

```bash
# 1. Login
docker login

# 2. Build for multiple platforms (recommended)
docker buildx create --use
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t deepeshkumar/whisperx-app:latest \
  -t deepeshkumar/whisperx-app:v1.0.0 \
  --push .

# That's it! Your image is now published
```

## Verify Your Published Image

```bash
# Pull your image from Docker Hub
docker pull yourusername/whisperx-app:latest

# Run it to test
docker run -d -p 3000:3000 yourusername/whisperx-app:latest
```

## Share with Others

Once published, anyone can use your image with:

```bash
docker pull yourusername/whisperx-app:latest
docker run -d -p 3000:3000 yourusername/whisperx-app:latest
```

Or with docker-compose:

```yaml
services:
  whisperx-app:
    image: yourusername/whisperx-app:latest
    ports:
      - "3000:3000"
```

## Update Your Image

When you make changes:

```bash
# Increment version
docker build -t yourusername/whisperx-app:v1.0.1 .
docker push yourusername/whisperx-app:v1.0.1

# Also update latest
docker tag yourusername/whisperx-app:v1.0.1 yourusername/whisperx-app:latest
docker push yourusername/whisperx-app:latest
```

## Tips

1. **Use semantic versioning**: v1.0.0, v1.1.0, v2.0.0
2. **Always tag with 'latest'**: Users expect it
3. **Write a good description**: On Docker Hub, add a detailed description
4. **Link to GitHub**: Add your GitHub repository link on Docker Hub
5. **Add a README**: Docker Hub displays README.md from your repo

## Troubleshooting

### Build fails
```bash
# Check your Dockerfile syntax
docker build --no-cache -t test .
```

### Push fails
```bash
# Make sure you're logged in
docker login

# Check image name matches your username
docker images | grep whisperx
```

### Image too large
```bash
# Check image size
docker images yourusername/whisperx-app

# Use .dockerignore to exclude unnecessary files
```

## Next Steps

After publishing:
1. Update README.md with your Docker Hub link
2. Add badge to README: `[![Docker Pulls](https://img.shields.io/docker/pulls/yourusername/whisperx-app)](https://hub.docker.com/r/yourusername/whisperx-app)`
3. Test pulling and running from different machines
4. Share on social media, Reddit, etc.
