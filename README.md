# Feedback System (Node.js & Express)

A lightweight Node.js (Express) based webhook and feedback system simulation, featuring a premium "Dark Luxury" frontend design.

## Features
- **Webhook Endpoint**: Receives guest data (name, email, visit date) via the `/api/webhook` endpoint.
- **Email Simulation**: Simulates sending an automated review request email (after a 24-hour delay) using an Ethereal Email test account.
- **Dynamic Frontend**: A 1-5 star rating UI with seamless English/Hungarian (ENG/HUN) bilingual support.
  - **4-5 Stars**: Displays a "Thank You" message and redirects the user to Google Maps to leave a public review.
  - **1-3 Stars**: Displays an internal complaint form to handle negative feedback privately. The submitted complaints are automatically saved to a local `complaints.json` file.

## Installation & Setup

1. Install the dependencies:
```bash
npm install
```

2. Start the Express server:
```bash
node server.js
```

3. Open the application:
Visit [http://localhost:3000](http://localhost:3000) in your browser to interact with the feedback UI.
