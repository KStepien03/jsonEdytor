# 🚀 Data Editor Pro

A powerful, full-stack application for editing, validating, and managing JSON data. Built with modern web technologies, this tool offers a seamless experience for developers working with data structures, providing features like schema inference, SQL conversion, and cloud storage.

## ✨ Features

- **Advanced JSON Editor**: Integrated Monaco Editor (VS Code like) for a robust editing experience with syntax highlighting, error detection, and auto-formatting.
- **Real-time Validation**: Instant feedback on JSON syntax and structure using standard libraries.
- **Data Visualization**: Interactive Tree View for navigating complex nested JSON structures effortlessly.
- **Smart Conversion**:
  - Convert JSON to **SQL INSERT statements**.
  - Infer **JSON Schema** from raw JSON objects.
  - Generate TypeScript interfaces (planned).
- **Mock Data Generation**: Create realistic mock data based on JSON schemas for testing purposes.
- **Cloud & Local Storage**:
  - **Save to Cloud**: Store your documents securely in a PostgreSQL database.
  - **Auto-Save**: Local storage drafts prevent data loss during browser sessions.
- **Theme System**: Fully supported Dark and Light modes for comfortable coding day or night.
- **Full CRUD**: Create, read, update, and delete documents with a clean dashboard interface.

## 🛠️ Tech Stack

### Frontend

- **Framework**: [React](https://react.dev/) (w/ Vite)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Editor**: [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

### Backend

- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **Validation**: [Zod](https://zod.dev/)
- **ORM/Query**: native `pg` client
- **Environment**: Dotenv

### DevOps

- **Containerization**: Docker & Docker Compose
- **Database Management**: pgAdmin (included)

## 📸 Screenshots

### JSON Editor & Visualizer

![Editor View](./screenshots/editor-view.png)

### Conversion Tools

![Conversion Tool](./screenshots/conversion.png)

### Document Dashboard

![Dashboard](./screenshots/dashboard.png)

## 🏁 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

- Node.js (v18+)
- Docker & Docker Compose

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/data-editor-pro.git
   cd data-editor-pro
   ```

2. **Install dependencies**

   ```bash
   # Install dependencies for root, client, and server
   npm run install:all
   ```

3. **Environment Setup**

   Ensure your `.env` variables match the Docker configuration (defaults work out of the box).

   **Server (.env):**

   ```env
   PORT=3001
   DB_HOST=localhost
   DB_PORT=5433
   DB_USER=postgres
   DB_PASSWORD=password
   DB_NAME=data_editor
   CORS_ORIGIN=http://localhost:5173
   ```

### Running the Application

1. **Start the Database**

   ```bash
   docker-compose up -d
   ```

2. **Start Development Servers**

   ```bash
   npm run dev
   ```

   - **Client**: `http://localhost:5173`
   - **Server / API**: `http://localhost:3001`
   - **pgAdmin**: `http://localhost:5050` (Login: `admin@admin.com` / `admin`)

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📄 License

This project is licensed under the MIT License.
