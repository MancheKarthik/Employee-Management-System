# Employee Management System

A full-stack web application for managing employees and departments, with a signed-in Admin/HR area and an employee self-service area. It is built with **ASP.NET Core Web API (.NET 10)**, **Entity Framework Core**, **SQL Server Express**, **JWT bearer authentication** and a **React + Vite + Tailwind CSS** interface.

It is intentionally kept simple and beginner-friendly: one API project with controllers, services and DTOs, and one React app that talks to it over REST using Axios. Passwords are stored only as BCrypt hashes. The React app keeps the login token in an HttpOnly cookie.

![Dashboard](docs/screenshots/dashboard.png)

---

## Table of contents

1. [Features](#features)
2. [Technology stack](#technology-stack)
3. [How the pieces fit together](#how-the-pieces-fit-together)
4. [Folder structure](#folder-structure)
5. [Prerequisites](#prerequisites)
6. [SQL Server setup](#sql-server-setup)
7. [Connection string configuration](#connection-string-configuration)
8. [User Secrets and environment variables](#user-secrets-and-environment-variables)
9. [Development admin account](#development-admin-account)
10. [Database creation (EF Core migrations)](#database-creation-ef-core-migrations)
11. [Sample data: reset or remove](#sample-data-reset-or-remove)
12. [Running the backend](#running-the-backend)
13. [Running the frontend](#running-the-frontend)
14. [User roles and permissions](#user-roles-and-permissions)
15. [Creating an employee login](#creating-an-employee-login)
16. [API documentation](#api-documentation)
17. [Security implementation](#security-implementation)
18. [Testing](#testing)
19. [Screenshots](#screenshots)
20. [Troubleshooting](#troubleshooting)
21. [Future improvements](#future-improvements)

---

## Features

**Sign-in and roles**
- Login page for Admin/HR and employees
- JWT access tokens (configurable lifetime, no refresh-token system)
- Admin dashboard for employees, departments and statistics
- Employee self-service page for the signed-in person's own record
- Employees can change their own phone, address and password
- Admin can create, activate and deactivate employee logins

**Dashboard**
- Total, active and inactive employee counts, and total departments (calculated by the API from SQL Server)
- Department-wise employee bar chart (active vs inactive)
- Recently added employees

**Employee directory**
- Table with ID, name, email, phone, department, job title, status and actions
- Search by first name, last name, full name or email (server-side)
- Filter by department and by active/inactive status
- View details, edit, and delete (with confirmation dialog)

**Add / edit employee**
- Form with first name, last name, email, phone, gender, date of birth, job title, salary, hire date, department, address and active status
- Instant validation in the browser **and** full validation in the API
- Duplicate email detection (case-insensitive) with the error shown under the email field

**Employee details**
- Profile layout with contact, personal and employment information (age and years of service are calculated)

**Department management**
- List, add, edit and delete departments
- View the employees in each department
- Deleting a department that still has employees is blocked with a clear message (HTTP 409)

**General**
- Loading indicators, friendly error messages with "Try again", success/error notifications
- Data is refreshed after every create, update and delete
- Responsive layout with sidebar navigation (collapses into a menu on small screens)
- Swagger UI for exploring and testing the API

---

## Technology stack

| Layer     | Technology                                                           |
| --------- | -------------------------------------------------------------------- |
| Backend   | C#, ASP.NET Core Web API (.NET 10), Entity Framework Core 10.0.15, JWT Bearer, BCrypt.Net-Next |
| Database  | SQL Server Express (tested with SQL Server 2025 Express)             |
| API docs  | Built-in OpenAPI document + Swagger UI (Swashbuckle.AspNetCore.SwaggerUI) |
| Frontend  | React 19, Vite 8, JavaScript, Tailwind CSS 4, React Router 7, Axios   |
| Tools     | Visual Studio Code, SQL Server Management Studio (SSMS), Git          |

No extra UI, chart or state-management libraries are used. The chart, notifications and dialogs are small hand-written components.

---

## How the pieces fit together

```
Browser (React app, http://localhost:5173)
   │  Axios HTTP request, e.g. GET /api/employees?search=priya
   ▼
ASP.NET Core API (http://localhost:5203)
   Controller   → receives the request, validation runs automatically ([ApiController])
   Service      → business rules (duplicate email, department exists, safe delete...)
   AppDbContext → Entity Framework Core turns LINQ into SQL
   ▼
SQL Server Express (database: EmployeeManagementDb)
```

Key ideas you can explain in an interview:

- **Models** (`Models/`) are the database tables. **DTOs** (`DTOs/`) are what the API sends and receives. Keeping them separate means we never expose database internals and we control exactly which fields can be written.
- **Dependency injection**: `Program.cs` registers `AppDbContext` and the services. ASP.NET Core creates them and passes them into controllers' constructors automatically.
- **Services behind interfaces** (`Interfaces/` + `Services/`) keep controllers thin and the business rules in one place.
- **Validation** happens twice: data annotations on the DTOs (e.g. `[Required]`, `[EmailAddress]`, age ≥ 18) produce `400 Bad Request` automatically; business rules in services produce `404`/`409`.
- **Global exception handler** (`Middleware/GlobalExceptionHandler.cs`) converts errors into clean JSON (`ProblemDetails`). Unexpected errors return a generic 500 message so stack traces and SQL details are never sent to the browser.
- **Migrations** (`Migrations/`) are C# files that describe how to create/update the database schema. They are version-controlled like any other code.
- **async/await** is used for every database call so the server isn't blocked while waiting for SQL Server.
- **CORS** is configured so only the React dev server (`http://localhost:5173`) can call the API from a browser. Cookies are allowed so the login cookie can be sent.
- **Authentication**: a JWT proves who is calling. `[Authorize]` decides what that person may do. The React app cannot be trusted to hide admin buttons.

---

## Folder structure

```
EmployeeManagement/
├── backend/
│   ├── api-smoke-test.ps1              # Automated API test script (37 checks)
│   └── EmployeeManagement.Api/
│       ├── Controllers/                # HTTP endpoints (Employees, Departments, Dashboard)
│       ├── Data/
│       │   ├── AppDbContext.cs         # EF Core context: tables, constraints, relationships
│       │   └── SeedData.cs             # 5 departments + 10 sample employees
│       ├── DTOs/                       # Request/response shapes + validation rules + mapping
│       ├── Exceptions/                 # NotFound / Conflict / BadRequest exceptions
│       ├── Interfaces/                 # Service contracts used for dependency injection
│       ├── Middleware/                 # Global exception handler
│       ├── Migrations/                 # EF Core migrations (database schema history)
│       ├── Models/                     # Employee and Department entities
│       ├── Services/                   # Business logic
│       ├── Properties/launchSettings.json
│       ├── EmployeeManagement.Api.http # Ready-made requests for the VS Code REST client
│       ├── appsettings.json            # Connection string + CORS origins
│       └── Program.cs                  # App startup: DI, Swagger, CORS, error handling
│
├── frontend/
│   └── employee-management-ui/
│       ├── .env.example                # Copy to .env (API base URL)
│       └── src/
│           ├── api/                    # Axios client + one file per resource
│           ├── components/
│           │   ├── dashboard/          # StatCard, DepartmentChart
│           │   ├── departments/        # DepartmentFormModal
│           │   ├── employees/          # EmployeeForm, EmployeeTable, EmployeeAvatar
│           │   ├── layout/             # Layout, Sidebar
│           │   └── ui/                 # Button, Card, Modal, ConfirmDialog, FormField, ...
│           ├── context/                # Toast (notification) provider
│           ├── hooks/                  # useFetch, useToast, useDebouncedValue
│           ├── pages/                  # One component per route
│           ├── utils/                  # Formatting, validation and error helpers
│           ├── App.jsx                 # Routes
│           └── main.jsx                # Entry point
│
├── docs/screenshots/                   # Images used in this README
├── README.md
└── .gitignore
```

---

## Prerequisites

| Tool | Version used | Check with |
| ---- | ------------ | ---------- |
| .NET SDK | 10.0.404 | `dotnet --version` |
| EF Core CLI tool | 10.0.15 | `dotnet ef --version` |
| Node.js | 24.10.0 (any recent LTS should work) | `node --version` |
| npm | 11.6.1 | `npm --version` |
| SQL Server Express | 2025 (2019/2022 also fine) | see below |
| SSMS (optional) | any | to browse the database |

Install the EF Core command-line tool once (it is needed for migrations):

```powershell
dotnet tool install --global dotnet-ef --version 10.0.15
```

---

## SQL Server setup

1. **Install SQL Server Express** from the [Microsoft SQL Server downloads page](https://www.microsoft.com/sql-server/sql-server-downloads) → *Express* → *Basic* installation.
   The default instance name is `SQLEXPRESS`, so the server name is `.\SQLEXPRESS` (the `.` means "this computer").

2. **Check that the service is running** (PowerShell):

   ```powershell
   Get-Service 'MSSQL$SQLEXPRESS'
   ```

   `Status` should be `Running`. If not: `Start-Service 'MSSQL$SQLEXPRESS'` (run PowerShell as Administrator), or open *Services* → *SQL Server (SQLEXPRESS)* → *Start*.

3. **(Optional) Connect with SSMS**: Server name `.\SQLEXPRESS`, Authentication *Windows Authentication*, tick *Trust server certificate*.

You do **not** need to create the database manually. EF Core creates `EmployeeManagementDb` when you run the migrations.

---

## Connection string configuration

The connection string lives in `backend/EmployeeManagement.Api/appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.\\SQLEXPRESS;Database=EmployeeManagementDb;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
}
```

- `Trusted_Connection=True` uses your **Windows login**, so there is no password in the file and it is safe to commit.
- `TrustServerCertificate=True` is needed for local development because SQL Server Express uses a self-signed certificate.

**Different server name?** Change `Server=` (for example `Server=localhost`, `Server=.\MSSQLSERVER01`, or `Server=(localdb)\MSSQLLocalDB` for LocalDB).

**Using a SQL login with a password?** Don't put the password in `appsettings.json`. Store it with .NET user-secrets (kept outside the project folder, so it can't be committed by accident):

```powershell
cd backend/EmployeeManagement.Api
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=.\SQLEXPRESS;Database=EmployeeManagementDb;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=True"
```

User-secrets override `appsettings.json` automatically when the app runs in the Development environment.

---

## User Secrets and environment variables

ASP.NET Core reads configuration in this order (later sources win): `appsettings.json`, then `appsettings.Development.json`, then **User Secrets** in Development, then **environment variables**.

| Setting | Where it belongs | Why |
| ------- | ---------------- | --- |
| `ConnectionStrings:DefaultConnection` | `appsettings.json` when it uses Windows authentication (no password). A SQL password goes in User Secrets or an environment variable. | A Windows connection string has no secret. A SQL password must not be committed. |
| `Jwt:Issuer`, `Jwt:Audience`, `Jwt:ExpiryMinutes` | `appsettings.json` | These are not secret. User Secrets or environment variables can override them. |
| `Jwt:Key` | User Secrets in Development. Environment variable `Jwt__Key` in Production. | This key signs every token. Anyone who has it can forge logins. |
| `AdminSeed:Email`, `AdminSeed:Password` | User Secrets in Development only. | Used once to create the first admin. Never put the password in `appsettings.json` or in C# source. |
| `Cors:AllowedOrigins` | `appsettings.json` | The React dev origin is not a secret. |
| `VITE_API_BASE_URL` | `frontend/employee-management-ui/.env` (copy from `.env.example`) | The browser needs the API address. Do not put passwords in this file. |

The double underscore in environment variables is the ASP.NET Core rule: `Jwt__Key` becomes `Jwt:Key`.

User Secrets are stored outside the project, under your Windows user profile (`%APPDATA%\Microsoft\UserSecrets\<id>\secrets.json`). They are not part of the git repository. The `<UserSecretsId>` in the `.csproj` file is only an identifier, not a password.

Configure them from the API project folder:

```powershell
cd backend/EmployeeManagement.Api
dotnet user-secrets init
dotnet user-secrets set "AdminSeed:Email" "admin@example.com"
dotnet user-secrets set "AdminSeed:Password" "REPLACE_WITH_A_STRONG_LOCAL_PASSWORD"
dotnet user-secrets set "Jwt:Key" "REPLACE_WITH_A_LONG_RANDOM_SECRET_KEY"
dotnet user-secrets set "Jwt:Issuer" "EmployeeManagementApi"
dotnet user-secrets set "Jwt:Audience" "EmployeeManagementClient"
dotnet user-secrets set "Jwt:ExpiryMinutes" "60"
```

`Jwt:Key` must be at least 32 characters. The examples above are placeholders. Replace them with your own values. The API refuses to start if the signing key is missing, and it never writes the key or the admin password to the console.

In Production, do **not** rely on User Secrets or on the development admin seed. Set environment variables instead:

```text
Jwt__Key
Jwt__Issuer
Jwt__Audience
Jwt__ExpiryMinutes
ASPNETCORE_ENVIRONMENT=Production
```

`AdminSeed__Email` and `AdminSeed__Password` are ignored unless the environment is Development.

---

## Development admin account

When the API starts in Development it looks for `AdminSeed:Email` and `AdminSeed:Password`.

- If either value is missing, it logs a warning and does not create an admin.
- If that email already exists, it leaves the existing password and role alone. Restarting the API does not reset the password.
- The password is hashed with BCrypt before it is saved.
- This code does not run when `ASPNETCORE_ENVIRONMENT` is Production (`builder.Environment.IsDevelopment()`).

There is no public registration page, and there is no API that lets someone create an Admin account.

---

## Database creation (EF Core migrations)

All commands run from the API project folder:

```powershell
cd backend/EmployeeManagement.Api
```

| Task | Command |
| ---- | ------- |
| Create the database and tables (and insert sample data) | `dotnet ef database update` |
| List migrations and see which are applied | `dotnet ef migrations list` |
| After changing a model: create a new migration | `dotnet ef migrations add DescriptiveName` |
| Undo the last migration (only if **not** applied yet) | `dotnet ef migrations remove` |
| Check if the model has changes without a migration | `dotnet ef migrations has-pending-model-changes` |
| Delete the whole database | `dotnet ef database drop --force` |

The project already contains the `InitialCreate` migration, which creates:

- **Departments**: `Id` (PK, identity), `DepartmentName` (nvarchar(100), required, **unique**), `Description` (nvarchar(500)), `CreatedAt` (datetime2)
- **Employees**: `Id` (PK, identity), `FirstName`/`LastName` (nvarchar(50)), `Email` (nvarchar(100), **unique**), `Phone` (nvarchar(20)), `Gender` (nvarchar(10)), `DateOfBirth`/`HireDate` (date), `JobTitle` (nvarchar(100)), `Salary` (decimal(18,2)), `DepartmentId` (**FK** → Departments, `ON DELETE NO ACTION`), `Address` (nvarchar(250)), `IsActive` (bit), `CreatedAt` (datetime2)
- **Users** (added by `AddUserAccounts`, without dropping employees or departments): `Id`, `Email` (nvarchar(100), **unique**), `PasswordHash` (nvarchar(100)), `Role` (nvarchar(20)), `EmployeeId` (nullable **FK** → Employees, `ON DELETE NO ACTION`, unique when not null), `IsActive`, `CreatedAt`, `UpdatedAt`

`AddUserAccounts` only creates the Users table. It does not delete or recreate Employees or Departments.

**Verify** in SSMS (or with `sqlcmd -S .\SQLEXPRESS -E -C -d EmployeeManagementDb -Q "SELECT COUNT(*) FROM Employees"`): the original sample is 10 employees and 5 departments.

---

## Sample data: reset or remove

The sample data (5 departments, 10 employees, 8 active / 2 inactive) is defined in `Data/SeedData.cs` using EF Core's `HasData`. It is inserted by the `InitialCreate` migration.

**Reset everything back to the original sample data** (deletes all your changes):

```powershell
cd backend/EmployeeManagement.Api
dotnet ef database drop --force
dotnet ef database update
```

**Delete all data but keep the tables** (run in SSMS or sqlcmd against `EmployeeManagementDb`):

```sql
DELETE FROM Employees;   -- employees first, because they reference departments
DELETE FROM Departments;
```

**Stop seeding sample data permanently** (e.g. before using the app for real):

1. In `Data/AppDbContext.cs`, delete the line `SeedData.Seed(modelBuilder);`.
2. Create and apply a migration that removes the seeded rows:

   ```powershell
   dotnet ef migrations add RemoveSampleData
   dotnet ef database update
   ```

   If you have added your own employees to the sample departments, move or delete them first. Otherwise SQL Server will refuse to delete those departments (that's the foreign key doing its job).

---

## Running the backend

```powershell
cd backend/EmployeeManagement.Api
dotnet restore        # first time only (downloads NuGet packages)
dotnet build
dotnet run            # uses the "http" profile → http://localhost:5203
```

When you see `Now listening on: http://localhost:5203`, open:

- **Swagger UI:** <http://localhost:5203/swagger>
- **OpenAPI JSON:** <http://localhost:5203/openapi/v1.json>
- **Quick check:** <http://localhost:5203/api/dashboard>

Stop the API with `Ctrl + C`.

> `dotnet watch` instead of `dotnet run` restarts the API automatically when you save a C# file.

---

## Running the frontend

Open a **second terminal** (the API must keep running):

```powershell
cd frontend/employee-management-ui
npm install                 # first time only
copy .env.example .env      # first time only (skip if .env already exists)
npm run dev
```

Open <http://localhost:5173>.

The API address comes from `.env`:

```
VITE_API_BASE_URL=/api
```

In development, Vite proxies `/api` to `http://localhost:5203`. That keeps the login cookie on `http://localhost:5173`, which is what the HttpOnly cookie needs. Restart `npm run dev` after changing `.env` or `vite.config.js`.

If you change the frontend port, add the new origin to `Cors:AllowedOrigins` in `appsettings.json`.

Other scripts: `npm run lint` (code checks), `npm run build` (production build into `dist/`).

Open <http://localhost:5173/login>. An Admin goes to the dashboard. An Employee goes to **My profile**.

---

## User roles and permissions

The API enforces these rules. Hiding a button in React is not the security check.

**Admin**

- View, add, edit and delete employees
- Search and filter employees
- Manage departments
- View dashboard statistics
- Create employee logins
- Activate or deactivate employee logins
- Change their own password

**Employee**

- Log in
- View their own profile, department, job title, hire date and employment status
- Update their own phone number and address
- Change their own password

An employee cannot view other employees, change salary, department, job title, hire date, employment status, role or employee id, create users, or call the admin APIs. The profile API ignores any employee id sent by the browser and loads the person attached to the JWT.

Missing or invalid tokens return **401 Unauthorized**. A logged-in user without permission returns **403 Forbidden**.

---

## Creating an employee login

1. Sign in as Admin.
2. Open **Employees** and choose a person.
3. In **Create login account**, enter the login email and a temporary password (8 to 72 characters).
4. The API always assigns the Employee role. It will not create an Admin from this form.
5. Share the temporary password with that person through a safe channel. The password is not shown again and is not stored in plain text.
6. Use **Deactivate login** to block sign-in without changing their employment status. Deleting the employee also deletes their login, so a login cannot point at a missing employee.

The same action is `POST /api/users/create-employee-account` (Admin only).

---

## API documentation

Base URL: `http://localhost:5203/api`. All requests and responses use JSON with camelCase property names. Dates use `yyyy-MM-dd`; `createdAt` is a UTC timestamp.

Except for `POST /api/auth/login`, every endpoint requires a valid JWT. Send either:

- `Authorization: Bearer <token>` (Swagger, the REST Client file, and the PowerShell tests), or
- the HttpOnly `access_token` cookie set when the React app logs in.

### Authentication

| Method | URL | Who | Description | Success | Errors |
| ------ | --- | --- | ----------- | ------- | ------ |
| POST | `/auth/login` | Anonymous | Email and password. Returns a JWT and safe user details. | 200 | 400, 401, 403 if the account is inactive |
| GET | `/auth/me` | Signed in | Current user. No password hash. | 200 | 401 |
| POST | `/auth/change-password` | Signed in | Changes the caller's own password. | 204 | 400, 401 |
| POST | `/auth/logout` | Signed in | Expires the login cookie. | 204 | 401, 403 if the CSRF header is missing |

Login body: `{ "email": "admin@example.com", "password": "your-password" }`

The React app also sends `X-Use-Cookie-Auth: true`. The API then sets `access_token` (HttpOnly) and `csrf_token` (readable). Later POST, PUT, PATCH and DELETE calls from the browser must send `X-CSRF-TOKEN` with the same value. Bearer-token calls skip that check.

The JSON login response includes `accessToken` for tools such as Swagger. The React app does not save that value in `localStorage`.

### Employee self-service

| Method | URL | Who | Description | Success | Errors |
| ------ | --- | --- | ----------- | ------- | ------ |
| GET | `/me/profile` | Employee | Own profile. Salary is not included. | 200 | 401, 403 |
| PUT | `/me/profile` | Employee | Update phone and address only. | 200 | 400, 401, 403 |

PUT body: `{ "phone": "+91 98765 43210", "address": "12 MG Road" }`

Extra fields such as `salary`, `role` or `employeeId` are ignored.

### Employee logins (Admin)

| Method | URL | Description | Success | Errors |
| ------ | --- | ----------- | ------- | ------ |
| POST | `/users/create-employee-account` | Create an Employee login | 201 | 400, 404, 409 |
| PATCH | `/users/{id}/status` | Activate or deactivate a login | 200 | 400, 404 |

Create body: `{ "employeeId": 1, "email": "person@example.com", "initialPassword": "temporary-password" }`

Status body: `{ "isActive": false }`

The response never includes the password or the hash. An admin cannot deactivate their own account.

### Employees

| Method | URL | Description | Success | Errors |
| ------ | --- | ----------- | ------- | ------ |
| GET | `/employees` | List employees (with department name) | 200 | – |
| GET | `/employees?search=priya&departmentId=1&isActive=true` | Search + filters (all optional) | 200 | – |
| GET | `/employees/{id}` | One employee | 200 | 404 |
| POST | `/employees` | Create employee | 201 + `Location` header | 400, 409 (duplicate email) |
| PUT | `/employees/{id}` | Update employee | 200 | 400, 404, 409 |
| DELETE | `/employees/{id}` | Delete employee | 204 | 404 |

`search` matches first name, last name, full name ("Aarav Sharma") or email. These employee and department routes are Admin only.

Example request body for POST/PUT:

```json
{
  "firstName": "Rohan",
  "lastName": "Gupta",
  "email": "rohan.gupta@example.com",
  "phone": "+91 91234 56789",
  "gender": "Male",
  "dateOfBirth": "1996-08-15",
  "jobTitle": "DevOps Engineer",
  "salary": 1250000,
  "hireDate": "2024-03-01",
  "departmentId": 1,
  "address": "21 FC Road, Pune",
  "isActive": true
}
```

Validation rules: names are required (max 50, letters/spaces/`.'-` only); email required, valid and unique; phone 7–20 characters (digits, spaces, `-`, `()`, optional leading `+`); gender is `Male`, `Female` or `Other`; employee must be at least 18; hire date can't be in the future and must be after the date of birth; salary between 1 and 100,000,000; department must exist; address max 250.

### Departments

Admin only.

| Method | URL | Description | Success | Errors |
| ------ | --- | ----------- | ------- | ------ |
| GET | `/departments` | List departments with `employeeCount` | 200 | – |
| GET | `/departments/{id}` | Department + its `employees` | 200 | 404 |
| POST | `/departments` | Create department | 201 | 400, 409 (duplicate name) |
| PUT | `/departments/{id}` | Update department | 200 | 400, 404, 409 |
| DELETE | `/departments/{id}` | Delete department | 204 | 404, **409 if employees are assigned** |

Request body: `{ "departmentName": "Operations", "description": "Optional, max 500 characters" }`

### Dashboard

Admin only. `GET /dashboard` → 200

```json
{
  "totalEmployees": 10,
  "activeEmployees": 8,
  "inactiveEmployees": 2,
  "totalDepartments": 5,
  "employeesByDepartment": [
    { "departmentId": 1, "departmentName": "Engineering", "employeeCount": 3, "activeEmployeeCount": 3 }
  ],
  "recentEmployees": [ { "id": 10, "fullName": "Divya Menon", "...": "..." } ]
}
```

### Error format

Validation errors (400):

```json
{
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": { "Email": ["Please enter a valid email address."] }
}
```

Business-rule errors (400/404/409):

```json
{
  "title": "Conflict",
  "status": 409,
  "detail": "Cannot delete the 'Engineering' department because 3 employee(s) are assigned to it. Move or delete those employees first."
}
```

Unexpected server errors return `500` with a generic message; the real details are only written to the API console log. The password and the JWT signing key are not written to that log. SQL parameter values are logged as `?`.

---

## Security implementation

- **Passwords** are hashed with BCrypt (work factor 12) and are never returned by an API. The `User.PasswordHash` property is also marked so it is left out of JSON if a user object is serialized by mistake.
- **JWT** tokens contain the user id (`sub`), email and role. They expire after `Jwt:ExpiryMinutes` (60 by default). The API checks the signature, issuer, audience and expiry. A deactivated account is rejected on the next request even if the token has not expired yet.
- **Roles** are checked with `[Authorize(Roles = "Admin")]` and `[Authorize(Roles = "Employee")]`. A fallback policy requires a signed-in user on every endpoint except login.
- **Cookies.** The React app stores the JWT in an HttpOnly, SameSite=Lax cookie so page scripts cannot read it. A separate CSRF cookie must be echoed in a header on requests that change data. Tokens are never placed in the URL. `localStorage` is not used.
- **Why this is still not perfect.** The login JSON body includes the token so Swagger and scripts can use it. A malicious script already running on the page could read that one response. The ongoing session uses the HttpOnly cookie, which that script cannot read. Do not put the token in `localStorage`.
- **Deleting an employee** also deletes that person's login. The database foreign key is `ON DELETE NO ACTION`, so SQL Server refuses to delete an employee while a login still points at them. The API removes the login first.
- **User.Email** is unique. `EmployeeId` is unique when it is not null, so one employee has at most one login and several admins (with a null `EmployeeId`) are allowed.

---

## Testing

### 1. Automated API smoke test

With the API running:

```powershell
cd backend
powershell -ExecutionPolicy Bypass -File .\api-smoke-test.ps1
```

It runs 38 checks: sign-in is required, then every CRUD endpoint, search/filters, invalid input (400), missing IDs (404), duplicate emails and department names (409), deleting a department that has employees (409), malformed JSON, and the CORS preflight. It creates its own test records and deletes them at the end. Expected last line: `Result: 38 passed, 0 failed`.

The script reads `AdminSeed:Email` and `AdminSeed:Password` from User Secrets. It does not print the password or the token.

### 2. Authentication and authorization checks

With the API running:

```powershell
cd backend
powershell -ExecutionPolicy Bypass -File .\auth-security-test.ps1
```

This covers wrong passwords, inactive accounts, expired and missing tokens, an employee calling admin APIs, an employee reading only their own profile, attempts to change salary or role, duplicate emails, a missing employee, and the check that existing employee and department counts are unchanged. Expected last line: `Result: 29 passed, 0 failed`.

### 3. Swagger UI

Open <http://localhost:5203/swagger>, expand an endpoint, click **Try it out**, then **Execute**.

### 4. VS Code REST Client

Install the *REST Client* extension, open `backend/EmployeeManagement.Api/EmployeeManagement.Api.http` and click **Send Request** above any request.

### 5. Manual UI checklist

- Dashboard shows 10 / 8 / 2 / 5 with the sample data
- Employees → type "sharma" → only Aarav Sharma is listed
- Filter Department = Human Resources and Status = Inactive → only Karan Mehta
- Add Employee → click *Add Employee* with an empty form → every required field shows a message
- Use an existing email (e.g. `aarav.sharma@example.com`) → "already exists" error under Email
- Save a valid employee → success notification and the profile page opens
- Edit → change department and status → profile and department counts update
- Departments → delete *Engineering* → blocked with a clear message
- Add, edit and delete a new empty department → success notifications
- Sign in as Admin and confirm the dashboard still shows the sample totals
- Open an employee and create a login, then sign out and sign in as that employee
- As the employee, open `/employees` and confirm you are sent back to My profile
- Stop the API and refresh a page → "Cannot reach the server" with a *Try again* button

---

## Screenshots

| Dashboard | Employee directory |
| --------- | ------------------ |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Employees](docs/screenshots/employees.png) |

| Employee profile | Departments |
| ---------------- | ----------- |
| ![Employee details](docs/screenshots/employee-details.png) | ![Departments](docs/screenshots/departments.png) |

| Delete confirmation | Department delete blocked (409) |
| ------------------- | ------------------------------- |
| ![Delete confirmation](docs/screenshots/delete-confirm.png) | ![Delete blocked](docs/screenshots/department-delete-blocked.png) |

> These were captured at a narrow (tablet) width. On a full-width desktop window the sidebar is always visible and the dashboard cards sit in one row. To add your own, save images into `docs/screenshots/` and reference them here.

---

## Troubleshooting

| Problem | Fix |
| ------- | --- |
| `A network-related or instance-specific error occurred while establishing a connection to SQL Server` | SQL Server isn't running or the server name is wrong. Check `Get-Service 'MSSQL$SQLEXPRESS'` and the `Server=` part of the connection string. |
| `The certificate chain was issued by an authority that is not trusted` | Keep `TrustServerCertificate=True` in the connection string. |
| `Login failed for user ...` | With Windows auth your Windows account needs access to the instance (it does by default for the user who installed SQL Server Express). Otherwise use a SQL login via user-secrets. |
| `dotnet ef` is not recognised | Run `dotnet tool install --global dotnet-ef --version 10.0.15`, then open a new terminal. |
| Build error "file is locked by another process" | The API is still running. Stop it with `Ctrl + C`, then build again. |
| Frontend shows "Cannot reach the server" | Start the API (`dotnet run`) and check `VITE_API_BASE_URL` in `.env`. |
| Browser console shows a CORS error | The frontend must run on `http://localhost:5173` (it's fixed in `vite.config.js`), or add your origin to `Cors:AllowedOrigins`. |
| `Port 5173 is already in use` | Another `npm run dev` is running. Close it, or stop the process using the port. |

---

## Future improvements

- Server-side pagination and sorting for large employee lists
- Unit tests (xUnit) for services and integration tests with `WebApplicationFactory`
- Frontend component tests (Vitest + React Testing Library)
- Soft delete / audit history (who changed what and when)
- Employee profile photos and document uploads
- Export employee list to CSV/Excel
- Docker Compose setup (API + SQL Server + frontend) and a CI pipeline (GitHub Actions)
- Deploy to Azure App Service + Azure SQL
