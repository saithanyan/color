# Hueme 3.0 - Fully Dockerized

The entire application stack (Frontend, Backend, Database, Auth) is containerized for easy deployment and development.

## 🚀 Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed and running.

### 1. Run Everything
Execute a single command to start the entire system:

```bash
docker-compose up --build
```
*Note: The `--build` flag ensures that the latest changes in your frontend/backend code are rebuilt into the containers.*

### 2. Access the App

| Service | URL | Credentials |
|:---|:---|:---|
| **Frontend** | [http://localhost:5173](http://localhost:5173) | - |
| **Backend API** | [http://localhost:8000](http://localhost:8000) | - |
| **Keycloak** | [http://localhost:8080](http://localhost:8080) | `admin` / `admin` |
| **pgAdmin** | [http://localhost:5050](http://localhost:5050) | `admin@hueme.com` / `password123` |
| **Postgres** | `localhost:5433` | `admin` / `password123` |

### 3. Development Mode
- **Frontend**: The `frontend` container maps your local folder, so changes you make to files in `frontend/src` will arguably **hot-reload** immediately.
- **Backend**: You will need to restart the container to see python changes unless you configure a volume mount for it (currently set to build-only for stability, but easy to change).

## 🛑 Stop Services
```bash
docker-compose down
```
values
