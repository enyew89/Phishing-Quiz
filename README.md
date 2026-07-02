# Cybersecurity Awareness Quiz Platform

A modern, responsive frontend-only quiz app built with HTML, CSS, and JavaScript.

---

## Live Demo (Hosted Online)

The Cybersecurity Awareness Quiz is publicly available online:

**Live URL:** https://cyber-awareness.faruqer.tech

You can access the test directly through the browser without installing anything.

The hosted version includes:

* Full multilingual support (English, Amharic, Arabic)
* Randomized questions and answers
* Awareness level evaluation
* Dark/light mode
* Local storage score tracking
* Research consent handling

---

## Features

* Loads questions from local JSON (`phishing_social_engineering_quiz_30_questions.json`)
* Includes localized question/option content for English, Amharic, and Arabic
* Optional name input or anonymous continuation
* Randomized question order and randomized options for every quiz session
* One-question-at-a-time flow with required answer selection
* Progress indicator and animated progress bar
* Bookmark questions and persist saved quiz progress in local storage
* Review answers screen with correct answers and explanations
* Score percentage and awareness level evaluation
* Recommendation message by awareness level
* Restart quiz functionality
* End-quiz-early action from the quiz screen
* Dark/light mode toggle with persistence
* Confetti celebration for scores above 80%
* Last result and score history saved in local storage
* Consent popup before quiz start for research data saving
* Accessible and mobile-responsive card-based design
* Works in both local server mode and direct file-open mode
* Locale files in `locales/` plus a small i18n helper for shared UI copy

---

## Folder Structure

```text
.
├─ app-file.js
├─ index.html
├─ styles.css
├─ phishing_social_engineering_quiz_30_questions.json
├─ questions-data.js
├─ locales/
│  ├─ en.json
│  ├─ am.json
│  └─ ar.json
├─ README.md
└─ js/
   ├─ utils/
   │  ├─ confetti.js
   │  ├─ i18n.js
   │  └─ shuffle.js
   └─ components/
      ├─ QuestionCard.js
      ├─ QuizScreen.js
      ├─ ResultScreen.js
      └─ WelcomeScreen.js
```

---

## Run Instructions

### Option 1: Open directly (no server)

1. Keep these files in the same folder: `index.html`, `app-file.js`, `questions-data.js`, and the `locales/` directory.
2. Open `index.html` directly in your browser.

This uses the standalone runtime (`app-file.js`) plus pre-bundled data (`questions-data.js`) for `file://` compatibility.

---

### Option 2: VS Code Live Server

1. Install **Live Server** extension (if not installed).
2. Right-click `index.html` and choose **Open with Live Server**.

---

### Option 3: Python simple HTTP server

In this project folder, run:

```bash
python -m http.server 5500
```

Then open:

```
http://localhost:5500
```

---

## Notes

* The app reads question content from `phishing_social_engineering_quiz_30_questions.json` and shared UI text from `locales/*.json`.
* Selected language, bookmarks, in-progress quiz state, theme preference, user name, last result, and score history are stored in local storage.
* The hosted production version may use a CDN or optimized static hosting platform.
