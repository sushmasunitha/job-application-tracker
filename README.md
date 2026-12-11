# Job Application Tracker (MERN)

A full-stack Job Application Tracker built using the MERN stack. It helps job seekers organize applications, track interview progress, schedule follow-ups, and monitor their job search through an interactive dashboard.

## Problem Statement

During a job search, application details, company information, interview dates, job links, and notes can become scattered across emails and spreadsheets.

This application provides a centralized platform to manage job applications, track their status, and identify applications that require follow-up.

## Technology Stack

| Layer | Technology |
|---|---|
| Database | MongoDB |
| ODM | Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React 18 |
| Build Tool | Vite |
| Charts | Recharts |
| API Communication | Fetch API |
| Testing | Jest, Supertest, MongoDB Memory Server |
| Programming Languages | JavaScript, JSX |

## Features

### 1. Application Management
- Add new job applications.
- Edit existing application details.
- Delete applications.
- Store company name, job position, location, salary range, job URL, application date, follow-up date, and notes.

### 2. Kanban Board
Organize applications into five statuses:
- Wishlist
- Applied
- Interview
- Offer
- Rejected

Change an application's status using the dropdown on its application card.

### 3. Search and Filtering
- Search applications by company name or job position.
- Filter applications by status.
- Sort applications by application date or company.

### 4. Dashboard and Analytics
- Display total applications.
- Track applied applications, interviews, and offers.
- Calculate response rate.
- Display follow-ups due.
- Visualize application status distribution using charts.

### 5. Validation and Error Handling
- Client-side form validation.
- Visual error indicators for invalid form fields.
- Server-side validation using Mongoose.
- Required-field, URL, and date validation.
- Centralized API error handling.
- Friendly error messages when the backend is unavailable.
- API request timeout after 10 seconds with a user-friendly message.

### 6. Loading and User Feedback
- Loading spinner while application data is being fetched.
- Immediate visual feedback for invalid form fields.
- Error messages for unsuccessful API requests.

## Application Screenshots

Add screenshots of your actual running application in this section.

Suggested screenshots:

1. Dashboard showing application statistics and Kanban board.
2. Add Application form.
3. Form validation with error messages.
4. Analytics dashboard with charts.

You can save the screenshots in a folder named `screenshots` and reference them like this:

```markdown
![Dashboard](screenshots/dashboard.png)

![Application Form](screenshots/application-form.png)

![Form Validation](screenshots/validation.png)

![Analytics](screenshots/analytics.png)
```

## Project Structure

```text
job-tracker/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── models/
│   │   │   └── JobApplication.js
│   │   ├── controllers/
│   │   │   └── applicationController.js
│   │   ├── routes/
│   │   │   └── applicationRoutes.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── utils/
│   │   │   └── ApiError.js
│   │   ├── app.js
│   │   └── index.js
│   │
│   ├── tests/
│   │   └── applications.test.js
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Stats.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── Board.jsx
│   │   │   ├── ApplicationCard.jsx
│   │   │   └── ApplicationForm.jsx
│   │   ├── api.js
│   │   ├── constants.js
│   │   ├── App.jsx
│   │   └── styles.css
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js 18 or later
- npm
- MongoDB local installation or MongoDB Atlas account
- Visual Studio Code (recommended)

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd job-tracker
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### 2. Configure the Backend

Open a terminal in the project root:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_ORIGIN=http://localhost:5173
```

Replace `your_mongodb_connection_string` with your MongoDB local or Atlas connection string.

**Important:** Never upload your `.env` file or database credentials to GitHub.

### 3. Start the Backend Server

From the `server` directory:

```bash
npm run dev
```

The backend API runs at:

```text
http://localhost:5000
```

Expected terminal output:

```text
MongoDB connected: ...
API listening on http://localhost:5000
```

### 4. Install and Start the Frontend

Open a second terminal in VS Code.

From the project root:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

Open this URL in your browser to access the application.

### 5. Frontend and Backend Connection

The React frontend communicates with the Express backend through API requests.

Vite is configured to proxy requests beginning with `/api` to:

```text
http://localhost:5000
```

This allows the frontend to communicate with the backend without hardcoding the backend URL throughout the application.

Keep both frontend and backend terminals running while using the application.

## API Documentation

Base API URL:

```text
http://localhost:5000/api
```

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server health |
| GET | `/api/applications` | Retrieve applications |
| GET | `/api/applications/stats` | Retrieve dashboard statistics |
| GET | `/api/applications/:id` | Retrieve one application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

### Supported Query Parameters

- `status` – Filter by application status.
- `search` – Search by company or position.
- `sort` – Sort applications by supported date or company fields.

### Application Data Fields

| Field | Description |
|---|---|
| company | Company name (required) |
| position | Job position (required) |
| location | Job location |
| status | Application status |
| appliedDate | Date of application |
| followUpDate | Follow-up date |
| jobUrl | Job posting URL |
| salaryRange | Expected salary range |
| notes | Additional notes |

## Validation and Error Handling

- Mongoose schema validation ensures valid application data.
- Client-side validation provides immediate feedback.
- Invalid form fields receive visual error styling.
- Only permitted fields are accepted from request bodies.
- Invalid MongoDB ObjectIds are handled with appropriate errors.
- Search input is regex-escaped.
- JSON request body size is limited.
- Centralized error-handling middleware manages validation errors, malformed JSON, and unexpected errors.
- API requests use a 10-second timeout to prevent indefinitely pending requests.
- API errors return consistent JSON responses.

## Testing

The backend integration tests use:

- Jest
- Supertest
- MongoDB Memory Server

Run the backend test suite:

```bash
cd server
npm test
```

### Test Coverage

The test suite covers:

- Application creation and default values.
- Missing required fields.
- Invalid application status.
- Invalid and valid job URLs.
- Invalid dates.
- Request field whitelisting.
- Malformed JSON.
- Listing, searching, filtering, and sorting.
- Retrieving, updating, and deleting applications.
- Invalid and unknown application IDs.
- Dashboard statistics and follow-up calculations.
- Unknown API routes.

### Backend Test Results

The backend integration test suite was executed successfully.

| Test Result | Count |
|---|---:|
| Test Suites Passed | 1 |
| Tests Passed | 16 |
| Tests Failed | 0 |

### Frontend Build Verification

The frontend production build was also executed successfully:

```bash
cd client
npm run build
```

The Vite production build completed successfully. Vite reported a bundle-size optimization warning for a JavaScript chunk larger than 500 kB, but the build itself succeeded.

No automated frontend test suite is currently included. Frontend functionality was manually verified, including application creation, editing, deletion, status changes, search, form validation, loading behavior, analytics, and dashboard updates.

**Testing note:** MongoDB Memory Server downloads a MongoDB binary when required. If you configure `TEST_MONGODB_URI` to use an external database, use a dedicated throwaway test database because the tests clear the application collection.

## Code0 AI-Assisted Development

The Code0 VS Code extension was used as an AI-assisted development tool during the project.

The suggestions provided by Code0 were reviewed against the actual source code and tested where appropriate. Implementation decisions were made after reviewing the existing functionality and test coverage.

### Activity 1: Understanding Project Setup and Architecture

- **Task:** Understand how to run the frontend and backend and how they communicate.
- **Code0 assistance:** Used Code0 to explore the project and identify development commands and frontend-backend connection details.
- **Independent verification:** Started the backend and frontend using their respective development commands and accessed the application through the browser.
- **Outcome:** Successfully started both servers and verified that the application was accessible.

### Activity 2: Backend Validation and Error-Handling Review

- **Task:** Review backend validation, API routes, controllers, database schema, and error-handling middleware.
- **Code0 assistance:** Analysed the backend implementation and identified potential validation and security improvements.
- **Independent verification:** Reviewed the suggestions against the actual source code and the existing 16 Jest integration tests.
- **Findings:** Confirmed that Mongoose schema validation, invalid date handling, ObjectId checks, mass-assignment protection, and centralized error handling were already implemented.
- **Decision:** Avoided unnecessary code changes and additional dependencies where the existing implementation already handled the identified cases.
- **Outcome:** Verified the backend validation implementation and identified optional edge-case tests for future improvement.

### Activity 3: Frontend Usability and API Reliability Improvements

- **Task:** Improve frontend validation feedback, loading indicators, and API request reliability.
- **Code0 assistance:** Reviewed the frontend and implemented visual validation styling, a loading spinner, and a 10-second API request timeout using AbortController.
- **Implementation:** Added invalid-field styling while preserving existing validation logic, introduced an accessible loading indicator, and added timeout handling with a friendly error message.
- **Independent verification:** Successfully built the frontend, ran all 16 backend tests, and manually verified form validation, loading behavior, and normal application functionality.
- **Files changed:** `client/src/api.js`, `client/src/components/ApplicationForm.jsx`, `client/src/App.jsx`, and `client/src/styles.css`.
- **Outcome:** Improved user feedback, accessibility, and handling of slow API responses while preserving existing backend functionality.

## Known Limitations

- Authentication and user-specific accounts are not implemented.
- Applications are stored in one shared collection.
- Kanban status changes use dropdowns rather than drag-and-drop.
- Pagination is not currently implemented.
- Search uses case-insensitive regular expressions.
- Automated frontend tests are not included.

## Future Enhancements

- User authentication and individual accounts.
- Drag-and-drop Kanban functionality.
- Application reminders and notifications.
- Pagination for large application lists.
- Export application records to CSV.
- Automated frontend testing.

## Conclusion

The Job Application Tracker demonstrates full-stack development using MongoDB, Express.js, React, and Node.js.

It provides a centralized solution for managing job applications, tracking application progress, monitoring follow-ups, and visualizing job search statistics.

The project also demonstrates API development, database integration, validation, error handling, testing, and responsible use of AI-assisted development tools.