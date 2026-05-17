# MVP Test Plan

## Auth Tests

- Register with valid data
- Register with invalid email or password mismatch
- Login with valid credentials
- Login with invalid credentials
- Restore session after app restart
- Logout and confirm protected screens are no longer accessible

## Profile Tests

- Complete profile setup for a new student
- Edit full name and phone number
- Edit education stage, grade level, specialization, goal, and daily study hours
- Validate required fields and numeric constraints

## Subjects Tests

- Load available subjects for the selected stage
- Attach one subject
- Attach multiple subjects
- Delete a selected subject
- Continue into the app after at least one subject is selected

## Study Plans Tests

- Load study plans list
- Filter study plans by status
- Create a manual plan
- Create an AI plan when backend mock mode is enabled
- Open study plan details
- Delete a study plan

## Tasks Tests

- Load today plan
- Load week plan
- Open task details
- Complete a task
- Skip a task
- Reopen a task
- Confirm Home, Today, Week, and Plan Detail reflect task status updates

## Quizzes Tests

- Load quizzes list
- Filter quizzes by type
- Create quiz with manual generation
- Create quiz with AI generation when backend mock mode is enabled
- Open quiz details
- Start a quiz attempt
- Answer MCQ question
- Answer true/false question
- Answer short answer question
- Move between previous and next questions
- Submit quiz
- Review result details and explanations
- Abandon in-progress attempt

## Student Sources Tests

- Open مكتبتي الدراسية from Home and AppHeaderMenu
- Confirm empty state appears when there are no folders and no sources
- Create a folder named الرياضيات
- Open the الرياضيات folder and confirm folder stats render
- Upload a small TXT file inside the الرياضيات folder
- Confirm the source appears in the folder sources list
- Upload a source without a folder
- Upload a small TXT file with title and no subject
- Upload PDF, image, Word, PowerPoint, and audio samples within 25MB
- Confirm file larger than 25MB is blocked before upload when size is available
- Confirm unsupported extensions show a clear message
- Confirm a file without a valid extension is blocked before upload
- Open source details and process the source
- Confirm source details show the folder name and can open the folder when linked
- Confirm backend process message is shown clearly
- Open use-with-characters screen and load capabilities
- Use source with Rasheed and confirm advice is displayed
- Use source with Khota and open study plan details if backend returns a plan id
- Use source with Fahes and open quiz details if backend returns a quiz id
- Use folder with Rasheed and confirm advice is displayed
- Use folder with Khota and open study plan details if backend returns a plan id
- Use folder with Fahes and open quiz details if backend returns a quiz id
- Confirm Kholasa and Sada show coming-soon messages without error styling
- Delete a source and return to the list
- Edit a folder name/description/color/icon
- Delete or archive a test folder according to backend behavior

## Profile and Settings Tests

- Open profile screen
- Open edit profile screen
- Open settings screen
- Open about screen
- Open privacy policy placeholder
- Open terms placeholder
- Re-open onboarding from settings

## Regression Tests

- Auth refresh flow still works after protected API calls
- Root navigation still gates onboarding, auth, profile setup, and subjects selection correctly
- Existing Phase 6 study plan flows still work
- Design System Preview remains reachable in dev mode

## Device Tests

- Test on at least one Android phone
- Test on one smaller device width
- Test on one tablet-sized or large device if available
- Verify RTL layout and text wrapping on all primary screens

## Network Tests

- Simulate slow API responses
- Simulate backend timeout
- Simulate 401 response and confirm refresh flow
- Simulate empty paginated responses
- Simulate validation errors for create plan and create quiz
