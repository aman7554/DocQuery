# DocQuery: AI-Powered PDF Assistant

DocQuery is an intelligent RAG (Retrieval-Augmented Generation) application designed to process, analyze, and chat with your PDF documents using vector-based search.

## 🛠 Tech Stack
* **Frontend**: Built with [Next.js](https://nextjs.org/) for a fast, responsive user interface.
* **Authentication**: Secured by [Clerk](https://clerk.com/) for seamless user management and identity protection.
* **Backend**: Node.js/Express handling PDF ingestion and background workers (BullMQ).
* **Infrastructure**: Qdrant (Vector Database) and Redis (Caching/Queue) managed via Docker.

## 🚀 Installation & Setup

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (Latest LTS recommended)
* [pnpm](https://pnpm.io/) installed globally
* [Docker Desktop](https://www.docker.com/) (to run Qdrant and Redis)

### 2. Infrastructure Setup
Use Docker to spin up the required database and caching services:
```bash
docker-compose up -d
```

### 3. Dependency Installation
From the root directory, install all required packages:
```bash
pnpm install
```
### 4. Environment Configuration
Create .env files in both client/ and server/ directories.
Fill the environment variables.

### 5. Running the Project
Execute the following commands from your root terminal:
```bash
pnpm --filter client dev
pnpm --filter server dev
pnpm --filter server dev:worker
```
## 📝 Features
PDF Uploads: Seamless integration for document ingestion.

AI Chat: Query your documents through an intuitive chat interface.

Persistent Storage: Vector search backed by Qdrant and queue management via Redis.
