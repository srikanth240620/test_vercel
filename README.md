# Node.js MVC Email Sender

A simple single-page Node.js web application built with the MVC pattern (Express + EJS + Mongoose + Nodemailer). No login is required.

## Features

- Single home page (`/`) with no authentication required
- Enter an email address (plus optional subject and message) and send an email immediately
- Saves every sent email to MongoDB
- Displays the sent email list below the form, sorted by most recent first
- Quick **Recent** chips and one-click **Resend** button to send an email again
- Tracks send count (`sentCount`), `status` (`sent` / `failed`), and `lastSentAt` timestamp
- Environment variable configuration via `.env`

## Folder Structure

```text
send_email/
├── config/
│   ├── db.js              # MongoDB connection
│   └── mailer.js          # Nodemailer transporter
├── controllers/
│   └── emailController.js # Route handlers (MVC Controller)
├── models/
│   └── Email.js           # Mongoose schema (MVC Model)
├── public/
│   ├── css/style.css      # Page styles
│   └── js/app.js          # Frontend helpers
├── routes/
│   └── emailRoutes.js     # Express routes
├── views/
│   └── index.ejs          # Home page UI (MVC View)
├── .env                   # Environment variables (update with your credentials)
├── .env.example           # Environment variable template
├── package.json
└── server.js              # App entry point
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Edit `.env` with your MongoDB URI and SMTP credentials.
   - For Gmail, enable 2-Step Verification and generate an **App Password** for `SMTP_PASS`.
3. Make sure MongoDB is running.
4. Start the app:
   ```bash
   npm start
   ```
   Or for development auto-reload:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` in your browser.
