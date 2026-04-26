# TEAMJARVIS

TEAMJARVIS is a student team members management web application built to register, store, and display team member profiles in a clean futuristic dashboard.

## Project Description

This project allows users to:

- Add a team member with profile image
- Store member details in MongoDB
- View all members in a card-based interface
- Open a detailed profile page for each member

## Tech Stack

- Frontend: React, Vite, Axios, React Router
- Backend: Node.js, Express, Multer
- Database: MongoDB with Mongoose

## Project Structure

```text
TEAMJARVIS/
|-- backend/
|-- frontend/
|-- .gitattributes
|-- .gitignore
|-- README.md
|-- backend.zip
|-- frontend.zip
`-- TASK.zip
```

## Installation Steps

1. Make sure Node.js and MongoDB are installed on your system.
2. Clone or download this repository.
3. Open two terminals.

### Backend Setup

```bash
cd backend
npm install
npm start
```

The backend runs on:

```text
http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## How to Run the App

1. Start MongoDB locally.
2. Start the backend from the `backend` folder.
3. Start the frontend from the `frontend` folder.
4. Open `http://localhost:5173` in your browser.

## API Endpoints

### Get all members

```text
GET /api/members
```

### Get member by ID

```text
GET /api/members/:id
```

### Add a new member

```text
POST /api/members
```

Required form data fields:

- `name`
- `role`
- `email`
- `contactNumber`
- `rollNumber`
- `department`
- `year`
- `additionalDetails`
- `image`

## Notes

- MongoDB connection used in this project:

```text
mongodb://localhost:27017/teamjarvis
```

- Uploaded images are stored in `backend/uploads/`
- `node_modules` and build files are excluded using `.gitignore`
