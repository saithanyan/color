# Hueme 3.0

A comprehensive platform for color analysis and consultation, featuring a modern frontend, powerful backend, and integrated machine learning models.

## 🚀 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites

Ensure you have the following installed:
- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [Python 3.9+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/)

---

### 1. Clone the Repository

```bash
git clone https://github.com/kalimuthu3/Hueme_3.0.git
cd Hueme_3.0
```

### 2. Start Infrastructure (Docker)

We use Docker Compose to run the database (PostgreSQL), Admin Interface (pgAdmin), and Authentication (Keycloak).

```bash
# Start all services in the background
docker-compose up -d
```

**Services will be available at:**
- **Keycloak**: [http://localhost:8080](http://localhost:8080) (Admin Console: `admin`/`admin`)
- **pgAdmin**: [http://localhost:5050](http://localhost:5050) (Email: `admin@hueme.com`, Pass: `password123`)
- **Postgres**: localhost:5433 (User: `admin`, Pass: `password123`, DB: `hueme_db`)

### 3. Backend Setup

The backend is built with FastAPI.

```bash
cd backend

# Create a virtual environment (optional but recommended)
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn main:app --reload --port 8000
```
The API will be available at [http://localhost:8000](http://localhost:8000).
API Documentation (Swagger UI): [http://localhost:8000/docs](http://localhost:8000/docs).

### 4. Frontend Setup

The frontend is built with React and Vite.

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```
The application will be accessible at [http://localhost:5173](http://localhost:5173).

---

## 📂 Project Structure

- **frontend/**: React/Next.js application for the user interface.
- **backend/**: FastAPI (Python) server for API and business logic.
- **ml/**: Machine Learning models and training scripts.
- **docker-compose.yml**: Definition for local infrastructure services.
