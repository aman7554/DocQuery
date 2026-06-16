# DocQuery: AI-Powered PDF Assistant

DocQuery is an intelligent RAG (Retrieval-Augmented Generation) application designed to process, analyze, and chat with your PDF documents using vector-based search.

## 🛠 Project Structure
* **Client**: A modern Next.js application managing the user interface and document uploads.
* **Server**: A Node.js/Express backend that handles file processing, background workers (BullMQ), and vector database operations.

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
