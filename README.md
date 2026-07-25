# JiTe² — The Modern Work OS for Teams

> **Conversation → Decision → Task → Execution → Progress**

JiTe² is a premium, real-time collaboration platform designed for startups, agencies, freelancers, and developer teams.

It combines the essential parts of team communication and project execution into one unified workspace:

* Real-time team chat
* Project rooms
* Kanban task management
* Task comments and checklists
* Decisions and pinned knowledge
* Activity timelines
* Workspace members and invitations
* Real-time notifications
* File sharing
* Multi-workspace collaboration

Instead of switching between Slack, Linear, Jira, Notion, and multiple other tools, JiTe² brings the essential workflow into one focused product.

The goal is simple:

> **Turn conversations into organized, trackable execution.**

---

## ✨ Why JiTe²?

Modern teams often discuss work in one application, manage tasks in another, store decisions somewhere else, and share files through another tool.

This creates fragmented workflows.

JiTe² is designed around a simpler workflow:

```text
💬 Conversation
      ↓
🧠 Decision
      ↓
✨ Task
      ↓
👥 Assignment
      ↓
📋 Execution
      ↓
📊 Progress
      ↓
✅ Completion
```

A team can discuss a task inside a room, convert the message into a real task, assign it to a teammate, move it through a Kanban board, comment on it, and track the entire history.

Everything stays connected.

---

# 🚀 Core Features

## 🔐 Authentication

JiTe² includes a complete authentication system powered by Supabase Auth.

Supported functionality includes:

* User registration
* Email/password login
* Session persistence
* Logout
* Password reset
* Protected application routes
* Authentication state synchronization
* Workspace-aware routing

Authenticated users are redirected intelligently based on their workspace membership.

For example:

```text
User logs in
    ↓
Does the user belong to a workspace?
    ↓
Yes ───────────────→ Workspace Dashboard
    │
    No
    ↓
Workspace Onboarding
```

---

# 🏢 Workspaces

Workspaces are the foundation of JiTe².

A workspace represents a team, company, agency, startup, or project organization.

Users can:

* Create workspaces
* Join workspaces
* Switch between multiple workspaces
* Invite team members
* Manage members
* Assign roles
* Create rooms and projects
* Collaborate with workspace members

Each workspace has its own isolated:

* Rooms
* Messages
* Tasks
* Decisions
* Files
* Activity
* Notifications

Workspace data is protected using Supabase Row Level Security.

---

# 👥 Team Collaboration

JiTe² is designed for real multi-user collaboration.

A workspace can contain multiple members with different roles.

Supported roles include:

| Role   | Permissions                                  |
| ------ | -------------------------------------------- |
| Owner  | Full workspace control                       |
| Admin  | Manage members, rooms, and projects          |
| Member | Collaborate, chat, and manage permitted work |

Members can work together in real time.

For example:

```text
User A creates a workspace
        ↓
User A invites User B
        ↓
User B accepts the invitation
        ↓
Both users join the same workspace
        ↓
Both users enter the same room
        ↓
Both users chat in real time
        ↓
A message becomes a task
        ↓
The task is assigned
        ↓
The assignee updates the task
        ↓
The original creator sees the update
```

---

# 💬 Real-Time Chat

Every room includes a real-time communication layer.

Users can:

* Send messages
* Receive messages in real time
* Edit messages
* Delete messages
* Reply to messages
* React to messages
* Pin important messages
* Share links
* Convert messages into tasks

Messages are synchronized using Supabase Realtime.

A message created by one user becomes visible to other authorized users without requiring a page refresh.

---

# ✨ Conversation → Task

One of the core features of JiTe² is converting conversation into execution.

For example, a user might write:

> “We need to finish the landing page before Friday.”

Instead of manually copying this into another task management tool, the user can click:

```text
✨ Convert to Task
```

JiTe² can then create a task connected to the original message.

The task can include:

* Title
* Description
* Assignee
* Priority
* Due date
* Checklist
* Comments
* Activity history

The original message remains connected to the task.

This creates a direct relationship between:

```text
Conversation
      ↓
Task
      ↓
Execution
```

---

# 📋 Kanban Task Management

JiTe² includes a visual Kanban board.

Tasks move through:

```text
Todo → Doing → Review → Done
```

Users can:

* Create tasks
* Edit tasks
* Assign tasks
* Change priorities
* Set due dates
* Drag and drop tasks
* Add comments
* Create checklists
* Complete checklist items
* Track task history

The board supports drag-and-drop interactions using `@dnd-kit`.

Task movement is persisted to Supabase.

The interface is designed to feel fast and responsive with optimistic updates where appropriate.

---

# 📝 Task Details

Every task has a dedicated detail experience.

Task details can include:

* Title
* Description
* Status
* Priority
* Assignee
* Due date
* Checklist
* Comments
* Activity history
* Original source message

Example:

```text
Task
├── Title
├── Description
├── Status
├── Priority
├── Assignee
├── Due Date
├── Checklist
├── Comments
├── Activity
└── Source Message
```

Tasks are designed to be simple enough for quick execution while still supporting detailed project work.

---

# ✅ Checklists

Tasks can contain checklist items.

Example:

```text
Landing Page Task

☑ Create wireframes
☑ Build hero section
☐ Add responsive layout
☐ Test mobile experience
```

Checklist progress is tracked automatically.

Example:

```text
2 / 4 completed
```

---

# 💬 Task Comments

Team members can collaborate directly inside a task.

Comments allow users to:

* Ask questions
* Share updates
* Provide feedback
* Discuss implementation details

Comments are persisted and can trigger activity and notifications.

---

# 🧠 Decisions

Important project decisions should not disappear inside a chat history.

JiTe² includes a dedicated Decisions system.

Users can pin important messages as decisions.

For example:

> “We will use Supabase for authentication and PostgreSQL for the primary database.”

That message can become a permanent project decision.

Decisions can be:

* Created from messages
* Given a title
* Enriched with context
* Viewed in the room
* Viewed in the workspace decisions section

This creates a permanent knowledge layer for the team.

---

# 📈 Activity Timeline

JiTe² keeps an audit trail of important workspace events.

Activity events can include:

* Workspace created
* Member joined
* Room created
* Task created
* Task assigned
* Task status changed
* Task completed
* Comment added
* Decision created
* File uploaded

Example:

```text
Alex created a new task
        ↓
Maya was assigned the task
        ↓
Maya moved it to Doing
        ↓
Alex added a comment
        ↓
Maya completed the checklist
        ↓
Task moved to Done
```

This helps teams understand what changed and when.

---

# 🔔 Notifications

JiTe² includes user-specific notifications.

Users can receive notifications for:

* Workspace invitations
* Task assignments
* Task comments
* Mentions
* Important task updates

Notifications are designed to be:

* Real-time
* User-specific
* Clickable
* Markable as read

The notification system is powered by Supabase data and realtime subscriptions.

---

# 📁 File Sharing

Rooms can contain shared files and links.

Files are managed using Supabase Storage.

The file system is designed to support:

* Uploading files
* Viewing metadata
* Downloading files
* Tracking uploaders
* Displaying upload timestamps
* Permission-aware access

Private workspace data should remain protected.

---

# 🔍 Command Palette

JiTe² includes a command-style navigation experience.

Users can quickly navigate through the application using:

```text
⌘ K
```

The command palette can be used for:

* Searching messages
* Finding tasks
* Opening rooms
* Navigating workspaces
* Finding decisions
* Accessing settings

The goal is to make navigation fast for power users.

---

# 🗺️ Application Structure

The application follows a protected route architecture.

```text
/
├── Landing Page
│
├── /auth
│   ├── Login
│   ├── Signup
│   └── Forgot Password
│
├── /reset-password
│
├── /invite/$token
│   └── Invitation Acceptance
│
└── /_authenticated
    │
    ├── /app
    │   └── Smart Workspace Redirect
    │
    ├── /onboarding
    │   └── Workspace Creation
    │
    └── /w/$slug
        │
        ├── Dashboard
        │
        ├── Tasks
        │
        ├── Activity
        │
        ├── Decisions
        │
        ├── Members
        │
        ├── Settings
        │
        └── /rooms/$roomId
            │
            ├── Chat
            ├── Board
            ├── Decisions
            ├── Files
            └── Activity
```

---

# 🏗️ Architecture

JiTe² uses a modern full-stack TypeScript architecture.

```text
Browser
   ↓
TanStack Router
   ↓
React UI
   ↓
TanStack Query
   ↓
Server Functions / Backend
   ↓
Supabase
   ├── PostgreSQL
   ├── Authentication
   ├── Realtime
   └── Storage
```

---

# 🛠️ Technology Stack

## Framework

* TanStack Start
* TanStack Router
* Vite
* Nitro

## Frontend

* React
* TypeScript
* Tailwind CSS v4
* Radix UI
* shadcn/ui

## Data

* TanStack Query
* Supabase PostgreSQL

## Authentication

* Supabase Auth

## Realtime

* Supabase Realtime

## Storage

* Supabase Storage

## Drag and Drop

* `@dnd-kit`

## Deployment Target

* Cloudflare

---

# 🗄️ Database Architecture

The application uses PostgreSQL through Supabase.

Core database entities include:

```text
auth.users
    ↓
profiles
    ↓
workspaces
    ↓
workspace_members
    ↓
rooms
    ├── messages
    │      ↓
    │   tasks
    │      ├── task_comments
    │      └── task_checklist_items
    │
    ├── decisions
    ├── files
    └── activity_events

users
    ↓
notifications

workspaces
    ↓
invitations
```

Main tables include:

* `profiles`
* `workspaces`
* `workspace_members`
* `rooms`
* `messages`
* `tasks`
* `task_comments`
* `task_checklist_items`
* `decisions`
* `files`
* `activity_events`
* `notifications`
* `invitations`

---

# 🔐 Security

Security is handled through Supabase Row Level Security.

Users should only be able to access data belonging to workspaces they are authorized to access.

The application uses different Supabase clients depending on the execution environment.

## Browser Client

Used for:

* Authentication
* User sessions
* Normal client-side database operations

## Server Client

Used only for trusted server-side operations.

Sensitive credentials such as service-role keys must never be exposed to browser code.

---

# ⚡ Real-Time Architecture

JiTe² uses Supabase Realtime for collaborative features.

Realtime-enabled areas include:

* Messages
* Tasks
* Activity events
* Notifications

Example:

```text
User A sends message
        ↓
Supabase INSERT event
        ↓
Realtime channel
        ↓
User B receives event
        ↓
TanStack Query updates
        ↓
User B sees message
```

The same pattern can be used for:

* Task updates
* Activity events
* Notifications

```

The exact structure may evolve as the project grows.

---

# 🚀 Getting Started

## Prerequisites

You will need:

* Node.js
* npm
* A Supabase project
* Git

Node.js can be installed using `nvm`.

---

## Clone the Repository

```bash
git clone https://github.com/SharmARohitt/JiTe-.git
cd JiTe-
```

---

## Install Dependencies

```bash
npm install
```

---

# 🔑 Environment Variables

Create a local environment file:

```bash
cp .env.example .env
```

Then configure the required environment variables.

Example:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_server_only_service_role_key
```

Never commit your real `.env` file.

Make sure `.env` is included in `.gitignore`.

Do not expose:

```env
SUPABASE_SERVICE_ROLE_KEY
```

in browser-side code.

---

# 🗃️ Supabase Setup

Create a Supabase project and configure:

* Authentication
* PostgreSQL database
* Realtime
* Storage
* Row Level Security

Run the project's database migrations according to the project's migration workflow.

Make sure the required tables and policies exist before running the complete application.

---

# 💻 Development

Start the development server:

```bash
npm run dev
```

The application will be available locally through the development server.

---

# 🧪 Quality Checks

Before opening a pull request or deploying, run the project's available validation scripts.

Typical checks include:

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm run build
```

If a script is not available in `package.json`, use the project's configured equivalent.

The goal is to keep the codebase:

* Type-safe
* Lint-clean
* Buildable
* Production-ready

---

# 🔄 End-to-End Collaboration Flow

The core JiTe² experience looks like this:

## User A

```text
Sign up
   ↓
Create workspace
   ↓
Create room
   ↓
Invite User B
   ↓
Send message
   ↓
Convert message to task
   ↓
Assign task to User B
```

## User B

```text
Accept invitation
   ↓
Join workspace
   ↓
Open room
   ↓
See message in realtime
   ↓
See assigned task
   ↓
Add comment
   ↓
Move task from Todo → Doing
```

## User A

```text
Receive update
   ↓
See comment
   ↓
See task status change
   ↓
Receive notification
   ↓
View activity event
   ↓
Pin important decision
```

This is the core workflow that makes JiTe² more than a traditional chat application.

---

# 🎯 Product Philosophy

JiTe² is built around a simple principle:

> **Work should move forward without constantly switching tools.**

A conversation should be able to become a decision.

A decision should be able to become a task.

A task should be connected to the people responsible for executing it.

Execution should be visible to the entire team.

The goal is to reduce the distance between:

```text
Talking about work
        ↓
Understanding the work
        ↓
Assigning the work
        ↓
Doing the work
        ↓
Finishing the work
```

---

# 🛣️ Roadmap

Potential future improvements include:

* AI-generated room summaries
* Automatic action-item extraction
* AI decision detection
* Advanced workspace analytics
* Calendar integrations
* GitHub integrations
* Slack import
* Email notifications
* Advanced permissions
* Custom workspace roles
* Automation workflows
* Public project links
* Advanced file previews
* Mobile applications
* Desktop applications
* More powerful search
* Workspace templates

---

# 🤝 Contributing

Contributions, suggestions, and feedback are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/your-feature
```

3. Make your changes.
4. Run quality checks.
5. Commit your changes.

```bash
git commit -m "feat: add your feature"
```

6. Push your branch.

```bash
git push origin feature/your-feature
```

7. Open a Pull Request.

Please keep contributions focused, well-structured, and consistent with the project's architecture.

---

# 🔒 Security

If you discover a security vulnerability, please do not publicly expose sensitive details.

Create a private security report or contact the project maintainer directly.

Never commit:

* Passwords
* API secrets
* Service-role keys
* Private tokens
* Database credentials
* Private environment files

---

# 📄 License

License information will be added as the project matures.

---

# 🌌 JiTe²

**A unified workspace for modern teams.**

```text
Chat.
Decide.
Execute.
Progress.
```

Built for teams that want less tool switching and more work completed.

---

⭐ If you find JiTe² interesting, consider starring the repository and following the project as it evolves.
