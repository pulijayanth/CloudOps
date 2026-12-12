# CloudOps

CloudOps is a MERN application for tracking incidents and deployment records. It was built for the Frigga Cloud Software Developer Intern assessment. It helps a team record operational issues, follow their status, and review deployment outcomes in one place.

The app records information entered by its users. It does not connect to AWS or Azure to monitor services or run deployments.

## Features and Functionality 
 
- Register and sign in with JWT authentication.
- Create incidents with a service, description, priority, status, creator, and assignee.
- Move incidents through their status workflow and keep an activity history.
- Let administrators assign or reassign incidents in the interface.
- Record deployments and their environment, version, outcome, notes, and optional commit hash.
- Track failed deployments with a required failure reason.
- View a dashboard with incident counts, a status chart, recent incidents, and deployment success rate.
- Validate input and show loading, empty, and error states.

## Roles and access

**Developer accounts** are created through public registration. Developers can create incidents and deployments. They can view incidents they created or were assigned and update incidents they can access. They can view deployment records and update deployments they recorded. They cannot assign incidents or delete records.

**Administrator accounts** are created with the `npm run admin:create` script. Admins can view all incidents, assign or reassign incidents, reopen closed incidents, and delete incident or deployment records. Admins can update any deployment.

All signed-in users can view deployment records. The server enforces these permissions even if a request is sent outside the React interface.

## Technologies

- React, Vite, Tailwind CSS, React Router
- Node.js, Express, Mongoose, MongoDB Atlas
- JSON Web Tokens and bcryptjs
- Recharts and Lucide React
- Node.js built-in test runner and Postman

## Application architecture

The React client sends REST requests to the Express API. Routes and middleware handle authentication and permissions. Controllers validate and pass requests to services, which apply workflow rules and use Mongoose models to read and write MongoDB Atlas records.

```text
client/  React pages, components, routing, and API helper
server/  Express API, routes, controllers, services, models, and validation
```

## Setup

Requirements: Node.js, npm, and a MongoDB Atlas connection string.

Clone the repository, then install each part:

```powershell
git clone https://github.com/pulijayanth/CloudOps.git
cd CloudOps\server
npm install
cd ..\client
npm install
```

Create `server/.env` with your own values. Do not commit this file or share its contents.

```env
PORT=5000
MONGODB_URI=your-atlas-connection-string
JWT_SECRET=your-private-signing-key
```

Create the first administrator from the server folder:

```powershell
cd ..\server
npm run admin:create
```

The script prompts for the account details and hides the password as you type. Public registration creates developer accounts.

## Run the application

Open two terminals from the project folder. Start the API in one:

```powershell
cd server
npm run dev
```

Start the client in the other:

```powershell
cd client
npm run dev
```

Open <http://localhost:5173>. The API health endpoint is <http://localhost:5000/api/health>.

## demonstration

[Watch the CloudOps demonstration]


https://github.com/user-attachments/assets/4cf78d14-b2d1-4235-85dd-2e027c558ef7



## Code0 experience

I used Code0 in read-only sessions to understand and review the project. I checked its explanations against the source code; it did not write the code for these activities.

| Task | What Code0 helped explain | What I checked |
| --- | --- | --- |
| Login flow | The path from the React login form through the API and Express to password verification and JWT authentication. | The login page, auth context, API helper, auth service, and middleware. |
| Incident workflow | How incidents are created, listed, updated, validated, and restricted by role. | The routes, controller, validator, service, model, and authorization middleware. |
| Errors and tests | How API errors are returned and which rules the current tests cover. | The error middleware and both validator test files. |

## Testing

Run the backend validator tests:

```powershell
cd server
npm test
```

Build the frontend:

```powershell
cd client
npm run build
```

The incident API workflow was also checked manually in Postman. The automated tests cover validation and status rules; they are not full browser or database integration tests.

## Known limitations

- The app records deployments but does not deploy software or monitor cloud providers.
- Incident and deployment lists are capped at 100 records; pagination is not implemented.
- Incident assignment is supported by the API, but is not yet available in the interface.
- The dashboard summarizes records returned by the API, so it may not represent all database records when there are more than 100.
- CORS is configured for local development. A hosted frontend needs its origin configured before deployment.
