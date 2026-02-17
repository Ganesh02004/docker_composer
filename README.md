# Docker Compose Learning Project

This repo is a small full-stack app used to learn Dockerization, container networking, and basic Docker/Compose workflows.

## What is inside

- `backend/`: Flask API with MongoDB (students CRUD-ish endpoints).
- `frontend/`: React app built with Vite and served by Nginx.
- `mongo`: MongoDB database.
- `mongo-express`: Web UI for MongoDB.

## Services (from docker-compose.yml)

- **backend**
  - Build: `./backend`
  - Port: `5000:5000`
  - Env: `MONGO_URI`, `MONGO_DB`, `MONGO_COLLECTION`
- **frontend**
  - Build: `./frontend`
  - Port: `5173:80` (Nginx serves the built React app)
- **mongo**
  - Image: `mongo:7`
  - Port: `27018:27017`
  - Volume: `./mongo-data:/data/db`
- **mongo-express**
  - Image: `mongo-express`
  - Port: `8081:8081`

## How containers talk to each other

Docker Compose creates a default network. Each service name is a DNS name on that network.
Examples:

- Backend connects to Mongo with `mongodb://admin:qwerty@mongo:27017/...`.
- Frontend can call backend using the service name `backend` if you configure the app to do so.

## Run the project

From the `docker_compose` folder:

```bash
docker compose up --build
```

Stop and remove containers:

```bash
docker compose down
```

Rebuild images without cache:

```bash
docker compose build --no-cache
```

## Useful URLs

- Frontend: http://localhost:5173
- Backend health: http://localhost:5000/api/health
- Backend students: http://localhost:5000/api/students
- Mongo Express: http://localhost:8081

## Common Docker commands

List running containers:

```bash
docker ps
```

List all containers:

```bash
docker ps -a
```

View logs:

```bash
docker logs backend
```

Exec into a container:

```bash
docker exec -it backend sh
```

List images:

```bash
docker images
```

Remove a container:

```bash
docker rm -f backend
```

Remove an image:

```bash
docker rmi <image_id>
```

## Push images to Docker Hub

All images are published under the `docker_learn` repository on Docker Hub.

### Simple method (using Docker Compose)

**PowerShell:**

```powershell
$env:DOCKER_USER="<YOUR_DOCKERHUB_USERNAME>"
docker login
docker compose build
docker compose push backend frontend
```

**Bash/Linux/macOS:**

```bash
export DOCKER_USER=<YOUR_DOCKERHUB_USERNAME>
docker login
docker compose build
docker compose push backend frontend
```

### Manual method (without compose)

If you prefer to push manually:

```bash
# Login to Docker Hub
docker login

# Tag built images
docker tag docker_compose-backend:latest <YOUR_DOCKERHUB_USERNAME>/docker_learn:backend
docker tag docker_compose-frontend:latest <YOUR_DOCKERHUB_USERNAME>/docker_learn:frontend

# Push images
docker push <YOUR_DOCKERHUB_USERNAME>/docker_learn:backend
docker push <YOUR_DOCKERHUB_USERNAME>/docker_learn:frontend
```

**Note:** Only `backend` and `frontend` are custom images. `mongo` and `mongo-express` come from Docker Hub, so you typically don't need to push them.

## Notes

- MongoDB data is persisted in `mongo-data/`.
- Backend runs on Flask and uses `pymongo` to store student records.
- Frontend is built by Vite and served by Nginx.
- All images are defined in docker-compose.yml with the pattern `${DOCKER_USER}/docker_learn:<service_name>`.
