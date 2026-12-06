# COMP3123 Assignment 2 – Employee Management System

## Student Information

- Name: Matthew Zygiel
- Student ID: 101487855
- Course: COMP3123 – Full Stack Development
- Institution: George Brown College

## Project Overview

This project is a full-stack Employee Management System developed
using the MERN stack. It extends the REST API developed in
Assignment 1 by introducing a React frontend, employee search,
profile picture uploads and Docker containerization.

Users can register, log in and securely manage their own employees
through a responsive web interface.

## Technologies Used

### Frontend
- React
- Vite
- React Router
- Axios
- Bootstrap
- HTML and CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt
- Multer
- Sharp
- Helmet
- Express Validator
- Express Rate Limit
- Morgan and Winston

### Infrastructure
- Docker
- Docker Compose
- Nginx
- Mongo Express

## Features

- User registration and authentication
- JWT-based authorization
- Protected frontend routes
- Employee creation, retrieval, updating and deletion
- Employee search by department and position
- Profile picture uploads and previews
- Image type and size validation
- User-specific employee data isolation
- Responsive employee dashboard
- Form validation and error handling
- Authentication rate limiting
- Backend logging and health monitoring
- Persistent Docker volumes

## Project Architecture

The React frontend communicates with the Express REST API
through Axios. The backend communicates with MongoDB through
Mongoose. The frontend does not connect directly to MongoDB.

The application runs using four Docker services:

| Service | Purpose | Port |
|---|---|---|
| Frontend | React application served by Nginx | 5173 |
| Backend | Express REST API | 8081 |
| MongoDB | Database | 27017 (internal) |
| Mongo Express | Database administration | 8082 |

The MongoDB database is named `comp3123_assignment2`.

Docker volumes preserve database records, uploaded profile
pictures and backend logs.

## Project Structure

```text
101487855_comp3123_assignment2_reactjs/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── utils/
│   ├── validators/
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Installation and Setup

### Prerequisites

- Docker Desktop
- Docker Compose
- Git
- Node.js and npm for local frontend development

### Environment Variables

From the root project directory, create the environment files.

Using PowerShell:

```powershell
Copy-Item .env.example .env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Configure the root `.env` file:

```env
MONGO_EXPRESS_USERNAME=admin
MONGO_EXPRESS_PASSWORD=your_secure_password
```

Configure `backend/.env`:

```env
PORT=8081
MONGODB_URI=mongodb://mongo:27017/comp3123_assignment2
JWT_SECRET=your_secure_jwt_secret
CORS_ORIGIN=http://localhost:5173
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Replace the JWT secret placeholder with the generated value.

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:8081
```

Private environment files are excluded from Git.

### Running with Docker

From the root project directory:

```bash
docker compose up --build -d
```

Verify the running containers:

```bash
docker compose ps
```

Access the application:

- Frontend: http://localhost:5173
- Backend: http://localhost:8081
- Mongo Express: http://localhost:8082
- Health endpoint: http://localhost:8081/health

To stop the application:

```bash
docker compose down
```

Do not use `docker compose down -v` unless you intend to
delete the stored database records and uploaded pictures.

### Local Frontend Development

Start the backend and database services using Docker:

```bash
docker compose up --build -d mongo mongo-express backend
docker compose stop frontend
```

Then run the React development server:

```bash
cd frontend
npm install
npm run dev
```

## REST API Endpoints

### User Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/v1/user/signup | Register a user |
| POST | /api/v1/user/login | Authenticate a user |

### Employee Endpoints

All employee endpoints require JWT authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/emp/employees | Retrieve owned employees |
| POST | /api/v1/emp/employees | Create an employee |
| GET | /api/v1/emp/employees/:id | Retrieve an employee |
| PUT | /api/v1/emp/employees/:id | Update an employee |
| DELETE | /api/v1/emp/employees?eid=ID | Delete an employee |
| GET | /api/v1/emp/employees/search | Search employees |

### Search Example

```text
GET /api/v1/emp/employees/search?department=Engineering&position=Developer
```

Search supports either department, position or both.
Searches are case-insensitive and support partial matches.

Search results are restricted to employees owned by the
authenticated user.

### Authentication Example

Login request:

```json
{
  "login": "testuser1",
  "password": "Test12345"
}
```

Protected requests must include the following header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## Profile Picture Uploads

Employee creation and update requests support multipart/form-data.

The image field is named `profile_picture`.

Supported image formats:

- JPEG
- PNG
- WebP

The maximum upload size is 2 MB.

Images are validated using Multer and Sharp, resized when
necessary, converted to WebP and stored using unique filenames.

MongoDB stores the image path rather than the raw image data.

## Security Implementation

The application implements the following security measures:

- Password hashing using bcrypt
- JWT authentication with token expiration
- Authorization middleware for protected endpoints
- Employee ownership validation
- Restricted CORS configuration
- Helmet security headers
- Authentication rate limiting
- Server-side input validation
- File type and file size validation
- Unique image filenames
- Environment variables for sensitive configuration
- Centralized error handling

Employee records contain a user ownership field. Database
queries are restricted to the authenticated user's ID.

Users cannot retrieve, modify or delete employee records
belonging to another user through the employee API.

## Frontend Authentication

JWT tokens are stored in localStorage to maintain authentication
when the browser is refreshed.

An Axios request interceptor automatically attaches the JWT
to protected API requests.

An Axios response interceptor handles unauthorized responses
by clearing the session and redirecting the user to login.

Protected routes prevent unauthenticated users from accessing
employee management pages.

## Testing

Testing was performed using Postman, the React frontend,
Mongo Express and Docker.

The following functionality was tested:

- User registration and login
- Invalid login credentials
- Employee creation, retrieval, updating and deletion
- Employee search
- Valid profile picture uploads
- Unsupported file type rejection
- Oversized file rejection
- Unauthorized API requests
- Employee ownership restrictions
- Cross-user access, update, deletion and search restrictions
- Protected frontend routes
- Authentication rate limiting
- Docker container operation
- Backend health endpoint

Additional testing evidence is included in the submission
screenshots.

### Sample Test Accounts

These accounts are intended for demonstration purposes only.

| Username | Password |
|---|---|
| testuser1 | Test12345 |
| testuser2 | Test12345 |

On a fresh installation, these accounts must first be created
using the signup page or API.

## Code Quality

The frontend was checked using ESLint:

```bash
npm run lint
```

The production build was verified using:

```bash
npm run build
```

Both commands completed successfully.

A targeted ESLint exception is used for the authentication
hook exported alongside the authentication provider.

## Logging and Health Monitoring

Morgan records HTTP requests and response status codes.
Winston manages application logging.

Passwords and JWT tokens are not intentionally included
in application logs.

The backend health endpoint is available at:

```text
GET /health
```

Backend logs can be viewed using:

```bash
docker compose logs --tail=30 backend
```

## Known Limitations

- JWT storage in localStorage introduces potential risks
  if an XSS vulnerability is present. HTTP-only secure
  cookies could be considered for a production application.
- Profile pictures are publicly accessible if their unique
  image URLs are known.
- Authentication rate limiting uses in-memory storage and
  resets when the backend restarts.
- MongoDB uses an internal Docker network without database
  authentication for this local development configuration.
- The application is configured for local Docker deployment
  rather than public cloud hosting.
- Additional automated tests and security hardening would
  be beneficial for a production deployment.

## Conclusion

This project demonstrates the development of a full-stack
MERN application with secure authentication, employee
management, image uploads, data isolation and containerized
deployment using Docker Compose.

## Author

Matthew Zygiel

George Brown College – Computer Programming & Analysis