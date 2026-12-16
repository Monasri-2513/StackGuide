# StackGuide - Engineering Knowledge & Handover Hub

## 1. Project Overview

StackGuide is a MERN-stack web application designed to organize engineering projects and their technical documentation in one place.

It helps users maintain project information, manage technical documents, and make engineering knowledge easier to access during project handovers.

## 2. Features

- **User Authentication:** User registration, login, and logout using JWT authentication.
- **Project Management:** Create, view, update, and delete engineering projects.
- **Project Details:** Maintain project descriptions, owners, technologies, and project status.
- **Documentation Management:** Create, view, edit, and delete project documentation.
- **Document Categories:** Organize documents into Setup Guide, Architecture, API Reference, Deployment, Handover, and Other.
- **Document Reading View:** Read document content in a dedicated reading panel.
- **User-specific Data:** Associate projects and documents with their respective users.
- **Persistent Storage:** Store application data in MongoDB.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Frontend Build Tools | Webpack, Babel |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| Development Tools | Git, npm, Postman |

## 4. Application Architecture

StackGuide follows a client-server architecture.

### Frontend
The React application provides the user interface for authentication, project management, and documentation management.

### Backend
The Node.js and Express.js application provides REST API endpoints, handles business logic, validates requests, and manages authentication.

### Database
MongoDB stores user accounts, projects, and documents. Mongoose provides schemas and database operations.

### Authentication and Authorization
- Passwords are hashed using bcryptjs.
- JWT tokens are used to authenticate users.
- Protected API routes verify the user's identity.
- Project and document operations are restricted to the authenticated user's records.

## 5. Project Structure

```text
StackGuide/
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â””â”€â”€ db.js
â”‚   â”œâ”€â”€ middleware/
â”‚   â”‚   â””â”€â”€ authMiddleware.js
â”‚   â”œâ”€â”€ models/
â”‚   â”‚   â”œâ”€â”€ User.js
â”‚   â”‚   â”œâ”€â”€ Project.js
â”‚   â”‚   â””â”€â”€ Document.js
â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â”œâ”€â”€ authRoutes.js
â”‚   â”‚   â”œâ”€â”€ projectRoutes.js
â”‚   â”‚   â””â”€â”€ documentRoutes.js
â”‚   â”œâ”€â”€ server.js
â”‚   â””â”€â”€ package.json
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ App.jsx
â”‚   â”‚   â”œâ”€â”€ App.css
â”‚   â”‚   â””â”€â”€ index.js
â”‚   â”œâ”€â”€ webpack.config.cjs
â”‚   â””â”€â”€ package.json
â”‚
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

## 6. Database Models and Relationships

### User
Stores registered user information, including name, email, and hashed password.

### Project
Stores project information such as:
- Name
- Description
- Status
- Owner
- Technologies
- User reference

### Document
Stores technical documentation such as:
- Title
- Category
- Content
- Associated project
- Creator
- User reference

### Relationship

- One user can own multiple projects.
- One user can own multiple documents.
- One project can contain multiple documents.
- Each document references its associated project.

## 7. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or another accessible MongoDB database
- Git

### Step 1: Clone the repository

```bash
git clone YOUR_PUBLIC_GITHUB_REPOSITORY_URL
cd StackGuide
```

### Step 2: Configure environment variables

The backend requires:

```env
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_SECURE_RANDOM_SECRET
```

For the original Windows development setup, the backend loads the environment file from:

```text
%USERPROFILE%\.stackguide-secrets\.env
```

Create this file locally and add your own values. Never upload your environment file or share its contents publicly.

### Step 3: Install backend dependencies

```powershell
cd backend
npm install
```

### Step 4: Start the backend

```powershell
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### Step 5: Install frontend dependencies

Open a second terminal:

```powershell
cd StackGuide/frontend
npm install
```

### Step 6: Start the frontend

```powershell
npm start
```

Open the application at:

```text
http://localhost:3000
```

## 8. Testing and Verification

The following application workflows were manually tested:

1. Created a test project.
2. Edited an existing project.
3. Created documentation for a project.
4. Edited and deleted a test document.
5. Signed out and signed back in.
6. Verified that project and documentation data persisted.

The document View action was also checked to confirm that document content opens in the reading panel.

Backend JavaScript syntax checks and the MongoDB connection were also verified during development.

A comprehensive automated test suite has not yet been added.

## 9. AI-Assisted Development Experience - Code0

Code0 was used as an AI-assisted repository analysis and code-review tool during the StackGuide assessment.

### Activity 1: Initial Repository and Architecture Analysis

**Task:** Asked Code0 to analyse the complete StackGuide repository as a senior full-stack software engineer.

**How it helped:**
- Explored the frontend and backend folder structures.
- Read important React, Express, route, model, and configuration files.
- Explained frontend-backend communication.
- Traced project creation and documentation workflows.
- Described database models and relationships.
- Suggested improvements to architecture, security, and maintainability.

**Independent verification:** Compared its explanations with the actual application source code.

**Outcome:** Obtained an initial technical overview and a list of potential issues to investigate.

### Activity 2: Focused Verification of Reported Issues

**Task:** Asked Code0 to verify the problems identified in its initial review without modifying any files.

**How it helped:**
- Examined project deletion and document relationships.
- Reviewed document creation when no projects exist.
- Checked API request validation.
- Inspected frontend loading and error handling.
- Reviewed frontend build configuration and duplicate entry points.
- Checked environment-file exclusion rules.

**Independent verification:** Compared the findings with the actual route handlers, frontend conditions, middleware, and configuration files.

**Outcome:** Identified inaccurate or outdated findings and distinguished them from genuine improvement opportunities.

### Activity 3: Final Security and Assessment Readiness Review

**Task:** Requested a final read-only review of authentication, authorization, API validation, MongoDB ownership, frontend error handling, security, and missing tests.

**How it helped:**
- Produced a structured list of potential security concerns.
- Suggested improvements to request validation and error handling.
- Identified maintainability and testing opportunities.
- Provided a final assessment-readiness report.

**Independent verification:** Checked the reported issues against the authentication routes, JWT middleware, user-specific database queries, project deletion logic, environment configuration, and frontend rendering.

**Outcome:** Used the review as a final verification checklist instead of applying recommendations without checking them.

### Challenges Faced While Using Code0

Although Code0 was useful for repository exploration and technical reviews, several limitations were encountered:

1. **Repository access and file-reading difficulties:** Some folder exploration and terminal commands failed, including commands that returned exit codes 255 or 1. Some file-reading attempts returned messages such as "nothing read." This made it difficult to inspect the complete repository consistently.

2. **Inaccurate authentication findings:** Code0 reported that authentication and authorization were missing, even though JWT-based authentication, protected routes, and user-specific database operations had already been implemented. This showed that its analysis did not always reflect the actual or latest source-code state.

3. **Outdated or incorrect bug reports:** Code0 reported that deleting a project left orphaned documents and that document creation could crash when no projects existed. Independent source inspection showed that the project deletion route already removed associated documents and the frontend disabled document creation when no projects existed.

4. **Incorrect file and line references:** Some reported line numbers and explanations did not accurately match the relevant implementation. For example, a reported document-creation crash pointed to code that already contained a safeguard.

5. **Need for independent verification:** Code0's recommendations could not be applied blindly. Each important finding needed to be compared with the actual implementation to avoid unnecessary changes to working functionality.

6. **Read-only review limitation:** The three review activities documented above explicitly requested analysis without file modifications. Therefore, they were used for understanding, debugging investigation, and review rather than automatic code changes.

### Responsible Use of AI

Code0 was used to support repository understanding and technical review. Its findings were independently checked before being accepted or rejected. Existing working functionality was preserved rather than changed simply because an AI review reported a potential problem.

## 10. Known Limitations and Future Improvements

- The frontend currently uses a local backend API address.
- The project is configured for local development; production deployment has not been completed.
- Automated backend and frontend test suites can be added.
- The main React application can be divided into smaller reusable components.
- Additional validation, security hardening, and structured error handling can be introduced.
- Pagination and improved data-fetching strategies can be considered as the application grows.

## 11. Conclusion

StackGuide demonstrates full-stack application development using React.js, Node.js, Express.js, and MongoDB. It provides authentication, project management, and technical documentation workflows in one application.

The project also demonstrates the use of AI-assisted code analysis alongside independent source-code verification and manual testing.

**Project:** StackGuide - Engineering Knowledge & Handover Hub  
**Architecture:** MERN Stack  
**Status:** Functional local development version
