# Requirements Document

## Introduction

The Ethiopian School Management System (SMS) is a full-stack web application designed to digitize and streamline the administration of Ethiopian K–12 schools (Grades 1–12). It covers student enrollment, staff management, timetabling, attendance, exams and grading (aligned to the Ethiopian national curriculum and grading scale), fee management in Ethiopian Birr (ETB), reporting, and in-app notifications. The system supports five roles — Admin/Principal, Teacher, Student, Parent, and Accountant — each with scoped access. The MVP targets schools with up to 5,000 students and is built on ASP.NET Core 8 Web API + Angular 18 with SQL Server.

---

## Glossary

- **SMS**: The Ethiopian School Management System described in this document.
- **Admin**: The Principal or school administrator with full system access.
- **Teacher**: A staff member assigned to teach one or more subjects to one or more classes.
- **Student**: An enrolled learner assigned to a class and section.
- **Parent**: A guardian linked to one or more students; can view their child's data.
- **Accountant**: A staff member responsible for fee and payment management.
- **Academic_Year**: The Ethiopian school year, typically running from September (Meskerem) to July (Hamle).
- **Term**: A subdivision of the Academic_Year (e.g., Semester 1, Semester 2, or three terms).
- **Class**: A grade-level grouping (Grade 1 through Grade 12).
- **Section**: A lettered subdivision of a Class (e.g., A, B, C).
- **Subject**: A course taught within a Class, drawn from the Ethiopian national curriculum.
- **Timetable**: The weekly schedule mapping Classes to Subjects, Teachers, rooms, and time slots.
- **Attendance_Record**: A daily record of a Student's presence status (Present, Absent, Late).
- **Exam**: A scheduled assessment (Mid-term, Final, or National Exam Prep) for a Class and Subject.
- **Mark**: A numeric score (0–100) awarded to a Student for an Exam in a Subject.
- **Grade_Letter**: The letter grade derived from a Mark using the configured grading scale.
- **GPA**: Grade Point Average calculated from a Student's Marks across all Subjects in a Term.
- **Result_Card**: A PDF document summarising a Student's Marks, Grade_Letters, and GPA for a Term.
- **Fee**: A financial obligation assigned to a Student (tuition, registration, transport, etc.) denominated in ETB.
- **Payment**: A recorded settlement of all or part of a Fee, denominated in ETB.
- **ETB**: Ethiopian Birr, the currency used for all financial transactions in the SMS.
- **Grading_Scale**: The school-configurable mapping of numeric ranges to Grade_Letters (default: 90–100 = A Excellent, 80–89.99 = B Very Good, 70–79.99 = C Good, 60–69.99 = D Satisfactory, 50–59.99 = E Needs Improvement, 0–49.99 = F Fail).
- **Notification**: An in-app or email message sent to a User by the SMS.
- **Announcement**: A broadcast message from Admin to all or selected Users.
- **Audit_Log**: A system record capturing who performed what action and when.
- **JWT**: JSON Web Token used for stateless authentication.
- **Role**: One of Admin, Teacher, Student, Parent, or Accountant assigned to a User.
- **SchoolDbContext**: The EF Core database context for the SMS.
- **ApplicationUser**: The ASP.NET Identity user entity extended with school-specific fields.

---

## Requirements

### Requirement 1: Authentication & Session Management

**User Story:** As a User, I want to log in with my credentials and receive a scoped session, so that I can access only the features permitted for my Role.

#### Acceptance Criteria

1. WHEN a User submits a valid email/phone and password, THE SMS SHALL issue a signed JWT containing the User's Role, UserId, and SchoolId with a configurable expiry (default 8 hours).
2. WHEN a User submits an invalid email/phone or incorrect password, THE SMS SHALL return an HTTP 401 response with a descriptive error message and SHALL NOT reveal which field was incorrect.
3. WHEN a JWT has expired, THE SMS SHALL reject the request with HTTP 401 and THE Angular_Client SHALL redirect the User to the login page.
4. THE SMS SHALL enforce Role-based route guards on every Angular route so that a User cannot navigate to a page outside their Role's permissions.
5. WHEN a User requests a password change and provides the correct current password and a new password of at least 8 characters, THE SMS SHALL update the password hash and invalidate existing tokens for that User.
6. IF a User submits a password change request with an incorrect current password, THEN THE SMS SHALL return HTTP 400 with a descriptive validation error.
7. THE SMS SHALL store passwords exclusively as ASP.NET Identity password hashes and SHALL NOT store plaintext passwords.
8. WHEN a User updates their profile (display name, phone, profile photo), THE SMS SHALL persist the changes and return the updated profile within 2 seconds.

---

### Requirement 2: Role-Based Dashboard

**User Story:** As a User, I want to see a dashboard tailored to my Role upon login, so that I can immediately access the metrics and actions most relevant to my work.

#### Acceptance Criteria

1. WHEN an Admin logs in, THE Dashboard SHALL display total enrolled students, today's school-wide attendance percentage, total pending fees in ETB, and the count of upcoming exams within the next 7 days.
2. WHEN a Teacher logs in, THE Dashboard SHALL display the Teacher's assigned classes for today, the attendance status for each assigned class (marked or not marked), and any upcoming exams for the Teacher's subjects.
3. WHEN a Student logs in, THE Dashboard SHALL display the Student's current class and section, the Student's attendance percentage for the current Term, the Student's most recent exam results, and any outstanding Fee balances in ETB.
4. WHEN a Parent logs in, THE Dashboard SHALL display a summary card for each linked Student showing attendance percentage, latest results, and outstanding fees in ETB.
5. WHEN an Accountant logs in, THE Dashboard SHALL display total fees collected in ETB for the current Term, total outstanding fees in ETB, and a list of Students with overdue Fees.
6. THE Dashboard SHALL load all metrics within 2 seconds of the User's login redirect.
7. WHERE the Admin has configured an Announcement, THE Dashboard SHALL display the Announcement prominently to all Users of the targeted Role(s).

---

### Requirement 3: School Profile & Academic Year Setup

**User Story:** As an Admin, I want to configure the school's profile and academic calendar, so that all modules operate within the correct institutional and temporal context.

#### Acceptance Criteria

1. THE SMS SHALL allow the Admin to create and update the school profile including school name, logo (image upload), physical address, phone number, email, and motto.
2. THE SMS SHALL store all monetary values with the currency code ETB and display the ETB symbol (Br) throughout the UI.
3. WHEN the Admin creates an Academic_Year, THE SMS SHALL require a unique name (e.g., "2016 E.C."), a start date, and an end date, and SHALL reject creation if the date range overlaps an existing Academic_Year.
4. WHEN the Admin creates a Term within an Academic_Year, THE SMS SHALL require a term name, start date, and end date that fall within the parent Academic_Year's date range.
5. IF the Admin attempts to delete an Academic_Year that has associated Students, Exams, or Fees, THEN THE SMS SHALL reject the deletion and return a descriptive error listing the blocking associations.
6. THE SMS SHALL allow the Admin to configure the Grading_Scale by defining numeric range boundaries and corresponding Grade_Letter labels; the ranges SHALL be contiguous and cover 0–100 with no gaps or overlaps.
7. WHEN the Admin saves a Grading_Scale, THE SMS SHALL validate that all ranges are contiguous, cover 0–100 exactly, and return a validation error if they do not.

---

### Requirement 4: Class & Section Management

**User Story:** As an Admin, I want to manage classes and sections, so that students and teachers can be correctly organised for scheduling and reporting.

#### Acceptance Criteria

1. THE SMS SHALL support Classes from Grade 1 through Grade 12 and SHALL allow the Admin to create Sections (A, B, C, or custom labels) within each Grade.
2. WHEN the Admin creates a Class-Section combination for an Academic_Year, THE SMS SHALL reject duplicate Grade-Section-AcademicYear combinations.
3. WHEN the Admin assigns a homeroom Teacher to a Class-Section, THE SMS SHALL validate that the Teacher exists and is active.
4. THE SMS SHALL display the list of all Class-Sections with their assigned homeroom Teacher and current student count.
5. IF the Admin attempts to delete a Class-Section that has enrolled Students, THEN THE SMS SHALL reject the deletion and return a descriptive error.

---

### Requirement 5: Subject Management

**User Story:** As an Admin, I want to manage subjects aligned to the Ethiopian national curriculum, so that timetables, exams, and marks are structured correctly.

#### Acceptance Criteria

1. THE SMS SHALL pre-load the following core Ethiopian national curriculum subjects: Mother Tongue, Amharic, English, Mathematics, General Science, Biology, Chemistry, Physics, Geography, History, Civics and Ethical Education, Physical Education, ICT, and Art & Music.
2. THE Admin SHALL be able to add custom subjects, mark subjects as core or elective, and assign subjects to specific Grade levels.
3. WHEN a Subject is assigned to a Class for an Academic_Year, THE SMS SHALL require a Teacher assignment via the ClassSubjectTeacher mapping.
4. IF the Admin attempts to delete a Subject that has associated Exams or Marks, THEN THE SMS SHALL reject the deletion and return a descriptive error.
5. THE SMS SHALL display all subjects with their type (core/elective), assigned grades, and assigned teachers.

---

### Requirement 6: Student Admission & Enrollment

**User Story:** As an Admin, I want to admit and enroll students with complete profile information, so that all downstream modules have accurate student data.

#### Acceptance Criteria

1. WHEN the Admin submits a new student admission form with full name, date of birth, gender, Class-Section, and at least one guardian contact, THE SMS SHALL create a Student record and a linked ApplicationUser account with the Student Role.
2. THE SMS SHALL accept an optional student photo upload (JPEG or PNG, max 2 MB) and store a reference to the file path.
3. WHEN the Admin submits a student admission form missing any required field, THE SMS SHALL return HTTP 400 with field-level validation errors.
4. THE SMS SHALL allow the Admin to record previous school name and previous grade for transfer students.
5. WHEN the Admin performs a bulk import via an Excel file conforming to the SMS template, THE SMS SHALL validate each row, import valid rows, and return a report listing the count of successful imports and any rows that failed with reasons.
6. IF a bulk import row contains a duplicate student ID or email, THEN THE SMS SHALL skip that row, record it as failed, and continue processing remaining rows.
7. THE SMS SHALL provide a student search interface supporting filters by Class, Section, gender, enrollment status (active/inactive), and free-text name search, returning results within 2 seconds.
8. WHEN the Admin deactivates a Student, THE SMS SHALL set the Student's status to inactive and SHALL prevent the Student from logging in.

---

### Requirement 7: Guardian / Parent Linking

**User Story:** As an Admin, I want to link parents and guardians to students, so that parents can access their child's academic and financial data.

#### Acceptance Criteria

1. THE SMS SHALL allow one Student to be linked to multiple guardians (mother, father, other).
2. WHEN a guardian is linked to a Student and does not yet have an account, THE SMS SHALL create an ApplicationUser with the Parent Role and send login credentials via email.
3. WHEN a Parent logs in, THE SMS SHALL display data only for the Students linked to that Parent and SHALL NOT expose data for other Students.
4. THE SMS SHALL allow the Admin to unlink a guardian from a Student without deleting the guardian's account.

---

### Requirement 8: Staff & Teacher Management

**User Story:** As an Admin, I want to manage teacher and staff records, so that assignments, timetables, and payroll-adjacent data are accurate.

#### Acceptance Criteria

1. THE SMS SHALL allow the Admin to create, update, and deactivate Teacher and Staff records including full name, gender, date of birth, phone, email, qualifications, and employment start date.
2. WHEN a Teacher record is created, THE SMS SHALL create a linked ApplicationUser with the Teacher Role.
3. THE SMS SHALL allow the Admin to assign a Teacher to one or more Subjects and one or more Class-Sections via the ClassSubjectTeacher mapping.
4. WHEN the Admin assigns a Teacher to a Subject-Class combination that already has a Teacher assigned, THE SMS SHALL replace the previous assignment and record the change in the Audit_Log.
5. IF the Admin attempts to deactivate a Teacher who is assigned to active Timetable slots in the current Term, THEN THE SMS SHALL warn the Admin and require explicit confirmation before proceeding.
6. THE SMS SHALL display a teacher profile page showing personal details, assigned subjects, assigned classes, and upcoming timetable slots.

---

### Requirement 9: Timetable Management

**User Story:** As an Admin, I want to create and manage weekly timetables, so that teachers, students, and parents know when and where each class takes place.

#### Acceptance Criteria

1. THE SMS SHALL allow the Admin to define time slots (period number, start time, end time) for each day of the school week (Monday through Friday, or as configured).
2. WHEN the Admin creates a Timetable entry assigning a Teacher to a Class-Subject-Day-Period slot, THE SMS SHALL check for conflicts where the same Teacher is already assigned to a different Class in the same Day-Period slot.
3. IF a Teacher conflict is detected, THEN THE SMS SHALL reject the Timetable entry and return a descriptive error identifying the conflicting slot.
4. WHEN the Admin creates a Timetable entry assigning a Class-Section to a Day-Period slot, THE SMS SHALL check for conflicts where the same Class-Section already has a different Subject in the same Day-Period slot.
5. IF a Class-Section conflict is detected, THEN THE SMS SHALL reject the Timetable entry and return a descriptive error.
6. THE SMS SHALL provide a weekly grid view of the Timetable filterable by Class-Section or by Teacher.
7. WHEN a Student or Parent views the Timetable, THE SMS SHALL display only the Timetable for the Student's enrolled Class-Section.
8. WHEN a Teacher views the Timetable, THE SMS SHALL display only the Timetable slots assigned to that Teacher.

---

### Requirement 10: Attendance Management

**User Story:** As a Teacher, I want to record daily attendance for my class, so that the school can monitor student presence and generate absenteeism reports.

#### Acceptance Criteria

1. WHEN a Teacher selects a Class-Section and a date, THE SMS SHALL display the full roster of enrolled Students for that Class-Section with attendance status options: Present, Absent, Late.
2. WHEN a Teacher submits attendance for a Class-Section on a given date, THE SMS SHALL persist one Attendance_Record per Student and record the submitting Teacher's UserId and submission timestamp.
3. IF a Teacher attempts to submit attendance for a Class-Section on a date for which attendance has already been submitted, THEN THE SMS SHALL allow the Teacher to edit the existing records and record the update in the Audit_Log.
4. THE SMS SHALL prevent a Teacher from submitting attendance for a Class-Section to which the Teacher is not assigned, returning HTTP 403.
5. WHEN an Admin views attendance reports, THE SMS SHALL provide filters by Class-Section, date range, and Student, and SHALL display attendance counts and percentages.
6. WHEN a Student's attendance falls below a configurable threshold (default 75%) in the current Term, THE SMS SHALL generate a Notification to the linked Parent(s) and to the Admin.
7. WHEN a Student or Parent views attendance history, THE SMS SHALL display a monthly calendar view showing Present, Absent, and Late days for the current and past Terms.
8. THE SMS SHALL allow the Admin to mark school-wide holidays so that those dates are excluded from attendance calculations.

---

### Requirement 11: Exam Scheduling

**User Story:** As an Admin, I want to schedule exams for classes and subjects, so that teachers, students, and parents are informed of upcoming assessments.

#### Acceptance Criteria

1. THE SMS SHALL support the following exam types: Mid-Term, Final, and National Exam Prep.
2. WHEN the Admin creates an Exam, THE SMS SHALL require exam type, Class-Section, Subject, scheduled date, and maximum marks (default 100).
3. WHEN the Admin creates an Exam, THE SMS SHALL check for scheduling conflicts where the same Class-Section already has a different Exam on the same date.
4. IF an Exam scheduling conflict is detected, THEN THE SMS SHALL return a descriptive error identifying the conflicting Exam.
5. THE SMS SHALL display an exam calendar view showing all scheduled Exams filterable by Class-Section, Subject, and exam type.
6. WHEN an Exam is created or updated, THE SMS SHALL generate a Notification to all Students in the affected Class-Section and to their linked Parents.

---

### Requirement 12: Marks Entry & Grade Calculation

**User Story:** As a Teacher, I want to enter student marks for exams and have grades calculated automatically, so that result cards can be generated without manual computation.

#### Acceptance Criteria

1. WHEN a Teacher selects an Exam, THE SMS SHALL display the roster of Students in the Exam's Class-Section with an input field for each Student's Mark (numeric, 0 to the Exam's maximum marks).
2. WHEN a Teacher submits marks, THE SMS SHALL validate that each Mark is a non-negative number not exceeding the Exam's maximum marks, and SHALL reject the submission with field-level errors if validation fails.
3. WHEN marks are saved, THE SMS SHALL automatically calculate the Grade_Letter for each Mark using the school's configured Grading_Scale.
4. THE SMS SHALL calculate a Student's Term GPA as the average of the Student's Grade_Letter grade points across all Subjects in the Term, weighted equally unless the Admin has configured subject weights.
5. WHEN a Teacher updates a previously submitted Mark, THE SMS SHALL recalculate the affected Grade_Letter and GPA and record the change in the Audit_Log with the previous and new values.
6. THE SMS SHALL prevent a Teacher from entering marks for an Exam assigned to a Class-Section the Teacher is not assigned to, returning HTTP 403.
7. WHEN all Subjects for a Student in a Term have marks entered, THE SMS SHALL generate a Notification to the Student and linked Parents that the Result_Card is available.

---

### Requirement 13: Result Cards & Progress Reports

**User Story:** As a Student or Parent, I want to view and download my result card, so that I have an official record of academic performance.

#### Acceptance Criteria

1. WHEN a Student or Parent requests a Result_Card for a completed Term, THE SMS SHALL generate a PDF containing the Student's full name, class, section, academic year, term, subject-wise marks and Grade_Letters, overall GPA, class rank, and the school's name and logo.
2. THE Result_Card PDF SHALL apply the Ethiopian Grading_Scale labels (e.g., "A Excellent", "B Very Good") as configured by the Admin.
3. THE SMS SHALL allow the Admin and Teacher to view and download Result_Cards for any Student in their assigned classes.
4. WHEN a Student or Parent downloads a Result_Card, THE SMS SHALL log the download event in the Audit_Log.
5. THE SMS SHALL display an online results view (not only PDF) showing the same data as the Result_Card within the Student's and Parent's dashboard.

---

### Requirement 14: Fee Structure & Invoice Generation

**User Story:** As an Accountant, I want to define fee structures and generate invoices per student per term, so that fee collection is systematic and traceable.

#### Acceptance Criteria

1. THE SMS SHALL allow the Admin or Accountant to define Fee types (e.g., Tuition, Registration, Transport, Library) with amounts in ETB per Class and per Term.
2. WHEN a Fee structure is saved, THE SMS SHALL validate that the amount is a positive number in ETB and that the Class and Term references exist.
3. WHEN the Accountant triggers invoice generation for a Class-Term, THE SMS SHALL create one Fee record per enrolled active Student for each applicable Fee type, denominated in ETB.
4. THE SMS SHALL prevent duplicate Fee records for the same Student, Fee type, and Term, returning a descriptive error if generation is attempted again.
5. WHEN a Fee record is created, THE SMS SHALL generate a Notification to the Student and linked Parents showing the amount due in ETB and the due date.
6. THE SMS SHALL display each Student's fee summary showing all Fee types, amounts in ETB, due dates, payment status (Unpaid, Partially Paid, Paid), and outstanding balance in ETB.

---

### Requirement 15: Payment Recording & Receipts

**User Story:** As an Accountant, I want to record payments against student fees and issue receipts, so that payment history is accurate and auditable.

#### Acceptance Criteria

1. WHEN the Accountant records a Payment, THE SMS SHALL require the Fee reference, amount paid in ETB, payment date, and payment method (Cash, Bank Transfer, or Other with a note field reserved for future Chapa/Telebirr integration).
2. WHEN a Payment is recorded, THE SMS SHALL update the Fee's outstanding balance and set the Fee status to Partially Paid if the balance is greater than zero, or Paid if the balance is zero.
3. IF the Accountant records a Payment amount that exceeds the Fee's outstanding balance, THEN THE SMS SHALL reject the Payment and return a descriptive error.
4. WHEN a Payment is recorded, THE SMS SHALL generate a PDF receipt containing the Student's name, Fee type, amount paid in ETB, payment date, payment method, receipt number, and the school's name and logo.
5. THE SMS SHALL maintain a complete Payment history per Student showing all Payments with dates, amounts in ETB, methods, and receipt numbers.
6. WHEN a Fee is fully paid, THE SMS SHALL generate a Notification to the Student and linked Parents confirming payment receipt.

---

### Requirement 16: Fee Reports & Accountant Dashboard

**User Story:** As an Accountant, I want to view fee collection reports and an overview dashboard, so that I can track revenue and follow up on outstanding balances.

#### Acceptance Criteria

1. THE Accountant_Dashboard SHALL display total fees collected in ETB for the current Term, total outstanding fees in ETB, total overdue fees in ETB, and a count of Students with overdue Fees.
2. THE SMS SHALL provide a fee collection report filterable by Class, Term, Fee type, and payment status, exportable as Excel or PDF.
3. THE SMS SHALL provide an overdue fees report listing Students with unpaid Fees past their due date, including Student name, class, Fee type, amount overdue in ETB, and days overdue.
4. WHEN the Admin or Accountant exports a fee report, THE SMS SHALL generate the file within 5 seconds for datasets up to 5,000 students.

---

### Requirement 17: Reports & Analytics

**User Story:** As an Admin, I want access to school-wide reports and visual analytics, so that I can make informed decisions about academic and operational performance.

#### Acceptance Criteria

1. THE SMS SHALL provide a dashboard chart showing daily attendance trends for the current Term, broken down by Class.
2. THE SMS SHALL provide a dashboard chart showing average exam performance by Class and by Subject for the current Term.
3. THE SMS SHALL provide a dashboard chart showing monthly fee collection totals in ETB for the current Academic_Year.
4. THE SMS SHALL allow the Admin to export the following reports as PDF or Excel: student list (with filters), attendance summary by Class and Term, exam results summary by Class and Term, and fee collection summary by Term.
5. WHEN the Admin applies filters (date range, Class, gender, Term) to a report, THE SMS SHALL return filtered results within 2 seconds for datasets up to 5,000 students.
6. THE SMS SHALL display class rank for each Student within their Class-Section based on Term GPA.

---

### Requirement 18: In-App Notifications

**User Story:** As a User, I want to receive in-app notifications for important events, so that I stay informed without leaving the application.

#### Acceptance Criteria

1. THE SMS SHALL deliver in-app Notifications to the relevant User(s) for the following events: new Result_Card available, Fee invoice generated, Payment confirmed, attendance below threshold, and new Announcement posted.
2. WHEN a User views the notification panel, THE SMS SHALL display all unread Notifications with a timestamp, event type, and a brief description, sorted by most recent first.
3. WHEN a User marks a Notification as read, THE SMS SHALL update the Notification's read status and remove it from the unread count badge.
4. THE SMS SHALL display an unread Notification count badge on the notification icon in the navigation header.
5. THE SMS SHALL retain Notification records for at least 90 days before archiving.

---

### Requirement 19: Email Notifications

**User Story:** As a User, I want to receive email notifications for critical events, so that I am informed even when I am not logged into the system.

#### Acceptance Criteria

1. WHEN a Fee invoice is generated for a Student, THE SMS SHALL send an email to the Student's registered email and to all linked Parents' emails containing the Fee details and due date in ETB.
2. WHEN a Result_Card becomes available, THE SMS SHALL send an email to the Student and linked Parents with a link to view the results.
3. WHEN a Student's attendance falls below the configured threshold, THE SMS SHALL send an email alert to the linked Parents and to the Admin.
4. THE SMS SHALL use a configurable SMTP server for email delivery and SHALL log failed email delivery attempts in the Audit_Log.
5. IF an email delivery attempt fails, THEN THE SMS SHALL retry delivery up to 3 times with exponential backoff before marking the Notification as delivery-failed.

---

### Requirement 20: Announcements

**User Story:** As an Admin, I want to post announcements to targeted user groups, so that important school-wide or role-specific information is communicated efficiently.

#### Acceptance Criteria

1. WHEN the Admin creates an Announcement, THE SMS SHALL require a title, body text, target audience (All Users, Teachers, Students, Parents, or Accountants), and an optional expiry date.
2. WHEN an Announcement is published, THE SMS SHALL create in-app Notifications for all Users matching the target audience.
3. WHEN an Announcement has an expiry date and the current date exceeds that date, THE SMS SHALL no longer display the Announcement on Dashboards.
4. THE SMS SHALL display active Announcements on the Dashboard for all Users in the target audience.
5. THE SMS SHALL allow the Admin to edit or delete an Announcement; deletion SHALL remove the Announcement from all Dashboards immediately.

---

### Requirement 21: Audit Logging

**User Story:** As an Admin, I want a complete audit trail of system changes, so that I can investigate discrepancies and ensure accountability.

#### Acceptance Criteria

1. THE SMS SHALL record an Audit_Log entry for every create, update, and delete operation on the following entities: Students, Teachers, Marks, Fees, Payments, Users, and Timetables.
2. EACH Audit_Log entry SHALL contain the entity type, entity ID, action type (Create/Update/Delete), the UserId of the actor, the timestamp, and the previous and new values for updated fields.
3. THE SMS SHALL allow the Admin to search and filter Audit_Log entries by entity type, actor UserId, date range, and action type.
4. THE SMS SHALL retain Audit_Log entries for a minimum of 1 year.
5. THE SMS SHALL NOT allow any User, including Admin, to delete or modify Audit_Log entries.

---

### Requirement 22: Security & Data Integrity

**User Story:** As an Admin, I want the system to enforce security and data integrity controls, so that student and financial data is protected.

#### Acceptance Criteria

1. THE SMS SHALL enforce HTTPS for all client-server communication.
2. THE SMS SHALL validate all API inputs using FluentValidation and return HTTP 400 with structured error details for any invalid request.
3. THE SMS SHALL apply Role-based authorization on every API endpoint so that a User can only access endpoints permitted for their Role.
4. WHEN a User's JWT is presented with a Role that does not have permission for the requested endpoint, THE SMS SHALL return HTTP 403.
5. THE SMS SHALL sanitize all user-supplied string inputs to prevent SQL injection and cross-site scripting.
6. THE SMS SHALL enforce a maximum file upload size of 5 MB for all file upload endpoints and reject larger files with HTTP 400.
7. THE SMS SHALL log all authentication failures, authorization failures, and unhandled exceptions via Serilog to a persistent log store.

---

### Requirement 23: Performance & Scalability

**User Story:** As an Admin, I want the system to perform reliably under the school's expected load, so that daily operations are not disrupted.

#### Acceptance Criteria

1. THE SMS SHALL return API responses for list endpoints (students, attendance, marks) within 2 seconds for datasets up to 5,000 students under normal load.
2. THE SMS SHALL return dashboard metric aggregations within 2 seconds.
3. THE SMS SHALL support at least 200 concurrent authenticated users without degradation of response times beyond 2 seconds.
4. THE SMS SHALL use database indexes on frequently queried foreign keys (StudentId, ClassId, ExamId, Date) to meet the performance requirements above.
5. WHERE background processing is required (bulk import, report generation, email delivery), THE SMS SHALL use Hangfire to execute jobs asynchronously and SHALL NOT block the HTTP response thread.

---

### Requirement 24: Multi-Language Readiness

**User Story:** As an Admin, I want the system to be ready for Amharic localisation, so that the school can switch to Amharic UI without a full redevelopment.

#### Acceptance Criteria

1. THE Angular_Client SHALL externalise all UI labels, button text, and error messages into Angular i18n resource files with English (en) as the default locale.
2. THE Angular_Client SHALL include a placeholder Amharic (am) locale file with the same keys as the English file, initially populated with English values.
3. WHEN a User selects a language from the language switcher, THE Angular_Client SHALL reload the UI in the selected locale without requiring a full page refresh.
4. THE SMS SHALL store student and staff names in a Unicode-compatible field (nvarchar) to support Amharic script entry.
