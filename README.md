# Scientific Calculator (Flask + HTML/CSS/JS)

A clean, responsive, **scientific calculator** with a Python (Flask) backend and a web frontend.
🔗 [View the Repository on GitHub](https://github.com/utkarshpatidarwork/Calculator.git)

## ✨ Features
- Basic arithmetic and decimals
- **Scientific**: sin, cos, tan, asin, acos, atan, log, log10, sqrt, factorial, power, modulo
- **Degrees/Radians toggle** (sin/cos/tan use degrees when toggled)
- **Inverse trig** returns degrees for usability
- **Constants**: π, e
- **Keyboard support**: numbers, operators, Enter, Backspace
- **Memory**: MC, MR, M+, M−
- **History panel** (click to reuse, stored in localStorage)
- **Light/Dark theme**
- Auto-close missing `)` on evaluate
- Safe evaluation (locked-down Python context)

## 🧱 Project Structure
calculator-project/
├──app.py      #when to host offline
├── index.html        # main calculator page
├── style.css         # styling
├── script.js         # calculator logic (all features we added)
├── README.md         # explain project, usage, features
├── LICENSE.txt       # open-source license
├── .gitignore        # ignore junk files
└── (optional) requirements.txt  # only if you connect Python backend



