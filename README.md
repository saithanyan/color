# Hueme 3.0 - Azure VM Enabled

Scale your application alongside others using this conflict-free configuration.

## 🌍 Services & Ports (Azure VM)
The configuration is hardcoded for **20.193.131.18**.

| Service | New Port | URL |
|:---|:---|:---|
| **Frontend** | `5174` | [http://20.193.131.18:5174](http://20.193.131.18:5174) |
| **Backend** | `8001` | [http://20.193.131.18:8001](http://20.193.131.18:8001) |
| **Keycloak** | `8081` | [http://20.193.131.18:8081](http://20.193.131.18:8081) |
| **pgAdmin** | `5051` | [http://20.193.131.18:5051](http://20.193.131.18:5051) |
| **Postgres** | `5434` | `20.193.131.18:5434` |

## 🚀 Azure Deployment Guide

### 1. VM Configuration
Ensure you open the **new firewall ports** in Azure:
- **5174** (Frontend)
- **8001** (Backend)
- **8081** (Keycloak)
- **5051** (pgAdmin)

### 2. GitHub Secrets
Update `AZURE_VM_HOST` to `20.193.131.18` if not already set.

### 3. Deploy
Push the code:
```bash
git add .
git commit -m "Configure ports for co-hosting on Azure VM"
git push origin Hueme_3.0
```
