# Focus Timer 🧠⏱️

A simple **focus / Pomodoro-style timer** built with **React + Vite**.
It helps you stay focused by running timed work sessions and counting how many sessions you complete.

---

## 🚀 Features

* Countdown timer (works internally in seconds)
* User inputs minutes, app converts to seconds automatically
* Session counter with configurable maximum
* Start, Stop and Reset controls
* Clean and beginner-friendly React logic
* Built with **Vite** for fast development

---

##  Tech Stack

* **React** (useState, useEffect)
* **Vite**
* **JavaScript (ES6)**
* **CSS**

---

##  Installation

Make sure you have **Node.js** installed.

```bash
npm install
```

---

## ▶️ Run the project

```bash
npm run dev
```

Then open your browser at:

```
http://localhost:5173
```

---


---

##  How it works (simple explanation)

* The user enters **minutes**
* The app converts them to **seconds** (`minutes * 60`)
* `setInterval` decreases the time every second
* When time reaches `0`:

  * The session counter increases
  * The timer resets to the original duration
* When the max number of sessions is reached, the focus ends

Time formatting is handled with:

```js
Math.floor(seconds / 60)
seconds % 60
```

---

##  Possible Improvements

* Pause / Resume button
* Sound or notification when session ends
* Dark mode
* Auto-start next session
* Real Pomodoro presets (25 / 5)

---

##  Author

Built as a **learning project** to understand:

* React state
* Effects and intervals
* Controlled inputs
* Clean component logic

---

##  License

Free to use for learning and personal projects.

---

Stay focused. Get out the phone. Be present. 💭🔥
