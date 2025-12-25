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

## ☁️ Deployment to Azure VM

We use **GitHub Actions** to automatically deploy the app whenever you push to the `Hueme_3.0` branch.

### 1. Prepare your Azure VM
1.  **Create an Ubuntu VM** on Azure.
2.  **Install Docker & Docker Compose** on the VM:
    ```bash
    sudo apt-get update
    sudo apt-get install -y docker.io docker-compose
    ```
3.  **Allow Ports** in Azure Networking settings (Inbound Rules):
    *   `80` / `443` (HTTP/HTTPS)
    *   `5173` (Frontend)
    *   `8000` (Backend)
    *   `8080` (Keycloak)
    *   `5050` (pgAdmin)

### 2. Configure GitHub Secrets
Go to your GitHub Repository -> **Settings** -> **Secrets and variables** -> **Actions** -> **New Repository Secret**.

Add the following secrets:
| Secret Name | Value |
|:---|:---|
| `AZURE_VM_HOST` | The Public IP address of your Azure VM. |
| `AZURE_VM_USERNAME` | The username you use to log in (e.g., `azureuser`). |
| `AZURE_VM_SSH_KEY` | The private SSH key (`.pem` content) used to access the VM. |

### 3. Deploy
Just push your changes to GitHub!
```bash
git add .
git commit -m "New features"
git push origin Hueme_3.0
```
The **Actions** tab in GitHub will show the deployment progress.

