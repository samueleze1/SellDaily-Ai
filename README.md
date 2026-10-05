# SellDaily AI

SellDaily AI is an AI-powered sales and business management application designed to help businesses manage customers, products, sales, analytics, subscriptions, and day-to-day business operations from a single platform.

The application combines a React and TypeScript frontend with an Express and Node.js backend, Firebase services, and Google's Gemini API.

## Features

* Business dashboard
* Customer management
* Product management
* Sales management
* Business analytics
* Financial analytics
* Notifications
* Subscription management
* AI-powered business assistance
* Firebase integration
* REST API
* Docker containerization
* Production-ready Node.js server

## Technology Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* Lucide React
* Motion

### Backend

* Node.js
* Express
* TypeScript
* esbuild

### Database and Cloud Services

* Firebase
* Cloud Firestore
* Firebase Authentication

### Artificial Intelligence

* Google Gemini API

### DevOps and Development

* Docker
* Node.js 22
* Git
* GitHub

## Application Architecture

SellDaily AI uses a Node.js application that serves both the React frontend and Express backend.

```text
User
 |
 v
React + Vite Frontend
 |
 v
Express + Node.js Backend
 |
 +---- Firebase / Firestore
 |
 +---- Google Gemini API
```

In development, Vite provides the frontend development environment through the Express server.

In production, the React application is compiled into the `dist` directory and Express serves the generated frontend files.

## Project Structure

```text
SellDaily-Ai/
|
+-- public/                       # Static assets
+-- src/                          # React frontend
+-- server.ts                     # Express backend
+-- package.json                  # Project dependencies and scripts
+-- package-lock.json             # Dependency lock file
+-- Dockerfile                    # Docker configuration
+-- .dockerignore                 # Docker build exclusions
+-- firestore.rules               # Firestore security rules
+-- firebase-applet-config.json   # Firebase configuration
+-- firebase-blueprint.json       # Firebase project configuration
+-- vite.config.ts                # Vite configuration
+-- tsconfig.json                 # TypeScript configuration
+-- index.html                    # Application entry point
+-- README.md                     # Project documentation
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

* Node.js
* npm
* Git
* Docker (optional, for containerized deployment)

### Clone the Repository

```bash
git clone https://github.com/samueleze1/SellDaily-Ai.git
```

Move into the project directory:

```bash
cd SellDaily-Ai
```

### Install Dependencies

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:3000
```

## Available Scripts

### Development

```bash
npm run dev
```

Starts the development server.

### Production Build

```bash
npm run build
```

Builds the React frontend and bundles the Express server for production.

### Production Server

```bash
npm start
```

Starts the compiled production server.

### Preview

```bash
npm run preview
```

Starts the Vite preview server.

### TypeScript Check

```bash
npm run lint
```

Runs TypeScript checks without generating output files.

## Docker

SellDaily AI includes Docker support for containerized development and deployment.

### Build the Docker Image

```bash
docker build -t selldaily-ai:latest .
```

### Run the Container

```bash
docker run -d -p 3000:3000 --name selldaily-app selldaily-ai:latest
```

The application will be available at:

```text
http://localhost:3000
```

### Check the Running Container

```bash
docker ps
```

### View Container Logs

```bash
docker logs selldaily-app
```

### Stop the Container

```bash
docker stop selldaily-app
```

### Remove the Container

```bash
docker rm selldaily-app
```

## Docker Configuration

The application uses Node.js 22 Alpine as its Docker base image.

```dockerfile
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

ENV NODE_ENV=production

EXPOSE 3000

CMD ["npm", "start"]
```

The production environment variable is important because it tells the Express server to serve the compiled React application from the `dist` directory.

## Docker Ignore

The project includes a `.dockerignore` file to prevent unnecessary files from being copied into the Docker image.

Files and directories excluded include:

```text
node_modules
npm-debug.log
.git
.gitignore
.env
.env.*
Dockerfile
docker-compose.yml
dist
coverage
.vscode
.idea
.DS_Store
*.log
README.md
```

## Environment Variables

Sensitive configuration should be stored using environment variables and should never be committed to the repository.

Example:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Firebase configuration should be configured according to the Firebase project being used.

Do not commit:

* API keys
* Passwords
* Private credentials
* Service account keys
* Other sensitive configuration

## API Endpoints

The Express backend provides API endpoints for different parts of the application.

Examples include:

```text
/api/health
/api/business
/api/products
/api/customers
/api/sales
/api/analytics
/api/analytics/financial
/api/notifications
/api/subscriptions
```

The application runs on port `3000`.

## Security

SellDaily AI follows several security practices:

* Sensitive configuration is handled through environment variables.
* Firebase security rules are used for Firestore access.
* Sensitive environment files are excluded from Git.
* Sensitive files are excluded from Docker builds.
* Backend functionality is handled through the Express server.
* Production configuration is separated from development configuration.

## Dockerization Experience

During the Dockerization process, the container initially started successfully but the application returned a `404 Not Found` response when accessed through the browser.

The issue was traced to the application's production serving logic.

The Dockerfile was updated to include:

```dockerfile
ENV NODE_ENV=production
```

This allowed the Express server to use its production configuration and serve the compiled React application from the `dist` directory.

The final container successfully ran the application on:

```text
http://localhost:3000
```

## Development and Deployment Workflow

```text
Source Code
     |
     v
npm install
     |
     v
npm run build
     |
     v
Docker Image
     |
     v
Docker Container
     |
     v
Port 3000
```

## What I Learned

Building SellDaily AI provided practical experience with:

* React application development
* TypeScript
* Node.js
* Express
* Firebase
* Cloud Firestore
* Firebase Authentication
* Google Gemini API
* REST API development
* Docker
* Production builds
* Git
* GitHub
* Application debugging
* Container troubleshooting
* Production environment configuration

## Future Improvements

Planned improvements include:

* Advanced AI business recommendations
* Automated sales forecasting
* Inventory alerts
* Advanced financial reporting
* Automated customer insights
* Expanded business analytics
* Mobile application support
* Additional payment integrations
* Automated business reports
* Expanded AI-powered business assistance
* Cloud deployment

## Author

**Samuel Eze**

Cloud & DevOps Engineer in Training | Software Developer

GitHub: https://github.com/samueleze1

## License

This project is currently maintained as a personal software project and portfolio application.
