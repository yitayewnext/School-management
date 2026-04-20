# Requirements Document

## Introduction

This feature enforces role-based access control (RBAC) across the School Management System. The system already has ASP.NET Identity with `ApplicationUser`, `IdentityRole`, JWT authentication, and a partial Angular `AuthGuard`. The goal is to complete and harden RBAC so that every API endpoint and every Angular route is protected according to the user's role, and that the UI adapts dynamically to show only what each role is permitted to see.

Roles in scope: **Admin**, **Teacher**, **Student**, **Parent**, **Accountant**.

---

## Glossary

- **API**: The ASP.NET Core 8 Web API (`SchoolApiService`)
- **UI**: The Angular 17+ frontend (`SchoolAppClient.NG`)
- **AuthGuard**: The Angular route guard (`auth.guard.ts`) that checks authentication and role membership before activating a route
- **RoleGuard**: An Angular route guard that enforces role-specific access on protected routes (may be merged into AuthGuard)
- **JWT**: JSON Web Token issued by the API on successful login, containing the user's role claims
- **Admin**: A user with the `Admin` role — full system access
- **Teacher**: A user with the `Teacher` role — manages attendance and marks for own classes
- **Student**: A user with the `Student` role — read-only access to own academic and fee data
- **Parent**: A user with the `Parent` role — read-only access to linked child's data
- **Accountant**: A user with the `Accountant` role — manages fees, payments, and financial reports
- **Resource Owner**: The authenticated user whose identity matches the data being accessed (e.g., a Student accessing their own record)
- **Unauthorized Response**: An HTTP 401 response returned when a request lacks a valid JWT
- **Forbidden Response**: An HTTP 403 response returned when a valid JWT lacks the required role
- **Permission Matrix**: The mapping of roles to allowed operations per resource
- **Seed Data**: Initial role and admin-user records inserted into the database on first startup

---

## Requirements

### Requirement 1: Role Seed Data

**User Story:** As a system administrator, I want the five standard roles to exist in the database on first startup, so that I can assign users to roles without manual setup.

#### Acceptance Criteria

1. WHEN the application starts and the `Admin`, `Teacher`, `Student`, `Parent`, and `Accountant` roles do not exist in the Identity role store, THE API SHALL create those five roles automatically.
2. WHEN the application starts and a default Admin user defined in `appsettings.json` does not exist, THE API SHALL create that user and assign the `Admin` role to it.
3. IF role seeding fails due to a database error, THEN THE API SHALL log the error with Serilog at the `Error` level and continue startup without throwing an unhandled exception.

---

### Requirement 2: JWT Role Claims

**User Story:** As a developer, I want every JWT to carry the authenticated user's roles as claims, so that both the API and the UI can make authorization decisions without additional lookups.

#### Acceptance Criteria

1. WHEN a user successfully authenticates, THE TokenService SHALL include one `ClaimTypes.Role` claim per role assigned to that user.
2. THE TokenService SHALL include a `ClaimTypes.NameIdentifier` claim containing the user's Identity ID in every issued token.
3. WHEN a user is assigned a new role via the `AssignRole` endpoint, THE API SHALL reflect the updated roles in the next token issued to that user upon re-login.
4. THE TokenService SHALL set the token expiry to no more than 8 hours from the time of issuance.

---

### Requirement 3: API Endpoint Authorization — Admin

**User Story:** As an Admin, I want exclusive control over user management, role management, school configuration, and all reports, so that sensitive operations cannot be performed by other roles.

#### Acceptance Criteria

1. THE API SHALL require the `Admin` role for all endpoints under `UsersController` that create, update, or delete users or roles (`register`, `create-role`, `edit-role`, `delete-role`, `AssignRole`).
2. WHEN a request to an Admin-only endpoint is received without a valid JWT, THE API SHALL return an HTTP 401 response.
3. WHEN a request to an Admin-only endpoint is received with a valid JWT that does not contain the `Admin` role claim, THE API SHALL return an HTTP 403 response.
4. THE API SHALL allow `Admin` role access to all controllers: Students, Staff, Attendance, Marks, Fees, Payments, Exams, Departments, Subjects, and Standards.

---

### Requirement 4: API Endpoint Authorization — Teacher

**User Story:** As a Teacher, I want to mark attendance and enter marks for my classes, so that I can fulfil my academic responsibilities without accessing unrelated data.

#### Acceptance Criteria

1. THE API SHALL allow the `Teacher` role to perform GET, POST, and PUT operations on `StudentAttendancesController` and `StaffAttendancesController`.
2. THE API SHALL allow the `Teacher` role to perform GET, POST, and PUT operations on `MarkEntriesController` and `MarksController`.
3. THE API SHALL allow the `Teacher` role to perform GET operations on `StudentsController`, `StandardsController`, `SubjectsController`, and `ExamSchedulesController`.
4. WHEN a Teacher attempts a DELETE operation on attendance or marks records, THE API SHALL return an HTTP 403 response.
5. WHEN a Teacher attempts to access fee, payment, or staff salary endpoints, THE API SHALL return an HTTP 403 response.

---

### Requirement 5: API Endpoint Authorization — Student

**User Story:** As a Student, I want to view my own profile, attendance, results, timetable, and fee status, so that I can monitor my academic progress.

#### Acceptance Criteria

1. THE API SHALL allow the `Student` role to perform GET operations on `StudentsController` scoped to the student's own record, identified by the `ClaimTypes.NameIdentifier` claim in the JWT.
2. THE API SHALL allow the `Student` role to perform GET operations on `StudentAttendancesController` scoped to the student's own records.
3. THE API SHALL allow the `Student` role to perform GET operations on `MarksController` and `MarkEntriesController` scoped to the student's own records.
4. THE API SHALL allow the `Student` role to perform GET operations on `FeesController` and `FeePaymentsController` scoped to the student's own records.
5. THE API SHALL allow the `Student` role to perform GET operations on `ExamSchedulesController` and `SubjectsController`.
6. WHEN a Student attempts to access another student's records, THE API SHALL return an HTTP 403 response.
7. WHEN a Student attempts any POST, PUT, or DELETE operation on academic or fee data, THE API SHALL return an HTTP 403 response.

---

### Requirement 6: API Endpoint Authorization — Parent

**User Story:** As a Parent, I want to view my linked child's attendance, marks, and fee information, so that I can stay informed about my child's progress.

#### Acceptance Criteria

1. THE API SHALL allow the `Parent` role to perform GET operations on `StudentsController` scoped to the student records linked to the authenticated parent's user account.
2. THE API SHALL allow the `Parent` role to perform GET operations on `StudentAttendancesController`, `MarksController`, `FeesController`, and `FeePaymentsController` scoped to the linked student's records.
3. WHEN a Parent attempts to access records of a student not linked to their account, THE API SHALL return an HTTP 403 response.
4. WHEN a Parent attempts any POST, PUT, or DELETE operation, THE API SHALL return an HTTP 403 response.

---

### Requirement 7: API Endpoint Authorization — Accountant

**User Story:** As an Accountant, I want to manage fees, payments, and financial reports, so that I can fulfil financial administration duties.

#### Acceptance Criteria

1. THE API SHALL allow the `Accountant` role to perform GET, POST, PUT, and DELETE operations on `FeesController`, `FeeTypesController`, `FeeStructuresController`, `FeePaymentsController`, `MonthlyPaymentsController`, `OthersPaymentsController`, and `DueBalancesController`.
2. THE API SHALL allow the `Accountant` role to perform GET operations on `StudentsController` and `StandardsController`.
3. WHEN an Accountant attempts to access staff salary, marks, attendance, or user management endpoints, THE API SHALL return an HTTP 403 response.

---

### Requirement 8: Angular Route Protection

**User Story:** As a developer, I want every Angular route to be protected by the AuthGuard so that unauthenticated users are redirected to the login page and unauthorized users are redirected to an access-denied page.

#### Acceptance Criteria

1. THE AuthGuard SHALL redirect unauthenticated users to `/login` with the originally requested URL preserved as a `returnUrl` query parameter.
2. WHEN an authenticated user navigates to a route whose `data.roles` list does not include any of the user's roles, THE AuthGuard SHALL redirect the user to `/access-denied`.
3. THE UI SHALL apply `canActivate: [AuthGuard]` to every route except `/login`, `/register`, and `/access-denied`.
4. WHEN a user successfully logs in and a `returnUrl` query parameter is present, THE UI SHALL navigate the user to the `returnUrl` after authentication.
5. THE UI SHALL provide an `/access-denied` route that displays a message indicating the user lacks permission, without exposing role or route details.

---

### Requirement 9: Angular Role-Based Navigation

**User Story:** As a user, I want the sidebar and navigation menu to show only the items I am permitted to access, so that I am not confused by links that would result in an access-denied error.

#### Acceptance Criteria

1. THE UI SHALL render sidebar navigation items only when the authenticated user's roles include at least one role permitted for that item.
2. WHEN the authenticated user holds the `Admin` role, THE UI SHALL display all navigation items.
3. WHEN the authenticated user holds the `Teacher` role, THE UI SHALL display navigation items for Attendance, Marks, Students (read), Subjects (read), and Exam Schedules (read).
4. WHEN the authenticated user holds the `Student` role, THE UI SHALL display navigation items for own Profile, own Attendance, own Marks, own Fees, and Exam Schedules.
5. WHEN the authenticated user holds the `Parent` role, THE UI SHALL display navigation items for linked child's Profile, Attendance, Marks, and Fees.
6. WHEN the authenticated user holds the `Accountant` role, THE UI SHALL display navigation items for Fees, Fee Types, Payments, Monthly Payments, Other Payments, Due Balances, and Students (read).
7. WHEN the user logs out, THE UI SHALL clear all navigation items and redirect to `/login`.

---

### Requirement 10: HTTP Interceptor — Token Attachment

**User Story:** As a developer, I want every outgoing HTTP request to automatically include the JWT Bearer token, so that API authorization checks receive the correct credentials.

#### Acceptance Criteria

1. THE AuthInterceptor SHALL attach an `Authorization: Bearer <token>` header to every outgoing HTTP request when a JWT is present in `localStorage`.
2. WHEN no JWT is present in `localStorage`, THE AuthInterceptor SHALL forward the request without an `Authorization` header.
3. WHEN the API returns an HTTP 401 response, THE AuthInterceptor SHALL clear the stored JWT and user data from `localStorage` and redirect the user to `/login`.
4. WHEN the API returns an HTTP 403 response, THE AuthInterceptor SHALL redirect the user to `/access-denied` without clearing the session.

---

### Requirement 11: Token Expiry Handling

**User Story:** As a user, I want to be automatically logged out when my session token expires, so that my account is not left accessible on a shared device.

#### Acceptance Criteria

1. WHEN the UI detects that the stored JWT has passed its expiry time, THE AuthService SHALL remove the JWT and user data from `localStorage` and redirect the user to `/login`.
2. THE UI SHALL check token expiry on every route navigation event.
3. WHEN a user's token expires mid-session and the API returns HTTP 401, THE AuthInterceptor SHALL trigger logout as defined in Requirement 10, Criterion 3.

---

### Requirement 12: User Management UI (Admin Only)

**User Story:** As an Admin, I want a UI to list users, assign roles, create roles, and delete roles, so that I can manage system access without using the API directly.

#### Acceptance Criteria

1. THE UI SHALL restrict the `/userlist`, `/role-index`, and `/assignrole/:id` routes to users with the `Admin` role.
2. WHEN an Admin navigates to `/userlist`, THE UI SHALL display a list of all registered users including their username, email, and assigned roles.
3. WHEN an Admin navigates to `/assignrole/:id`, THE UI SHALL display a form pre-populated with the selected user's current roles and allow the Admin to add or remove roles from the defined role set.
4. WHEN an Admin submits a role assignment change, THE UI SHALL call the `AssignRole` API endpoint and display a success or error message based on the response.
5. WHEN an Admin creates or deletes a role via the `/role-index` page, THE UI SHALL call the corresponding API endpoint and refresh the role list upon success.

---

### Requirement 13: Access Denied Page

**User Story:** As a user who navigates to a restricted route, I want to see a clear access-denied message, so that I understand why the content is not visible.

#### Acceptance Criteria

1. THE UI SHALL provide a dedicated `/access-denied` component that displays a message informing the user that they do not have permission to view the requested page.
2. THE `/access-denied` component SHALL display a button that navigates the user back to the application home page (`/home`).
3. THE `/access-denied` route SHALL NOT require authentication, so that users redirected before login can still see the page.
