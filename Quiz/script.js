// ==========================
// DEFAULT QUIZ DATA
// ==========================
const defaultQuizData = [
    {
        question: "Which language runs in a web browser?",
        a: "Java",
        b: "C",
        c: "Python",
        d: "JavaScript",
        correct: "d",
    },
    {
        question: "What does CSS stand for?",
        a: "Central Style Sheets",
        b: "Cascading Style Sheets",
        c: "Cascading Simple Sheets",
        d: "Cars SUVs Sailboats",
        correct: "b",
    },
];

// Load quiz data from localStorage or default
if (!localStorage.getItem("quizData")) {
    localStorage.setItem("quizData", JSON.stringify(defaultQuizData));
}
let quizData = JSON.parse(localStorage.getItem("quizData"));

// ==========================
// LOGIN & SIGNUP LOGIC
// ==========================
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");

if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        let users = JSON.parse(localStorage.getItem("users")) || [];
        const username = document.getElementById("signupUsername").value;
        const password = document.getElementById("signupPassword").value;

        if (users.find((u) => u.username === username)) {
            alert("Username already exists!");
            return;
        }

        users.push({ username, password });
        localStorage.setItem("users", JSON.stringify(users));
        alert("Signup successful! Please login.");
        window.location.href = "index.html";
    });
}

if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        let users = JSON.parse(localStorage.getItem("users")) || [];
        const username = document.getElementById("loginUsername").value;
        const password = document.getElementById("loginPassword").value;

        // Check for admin login
        if (username === "admin" && password === "admin123") {
            localStorage.setItem("currentUser", "admin");
            window.location.href = "admin.html";
            return;
        }

        // Check for normal user login
        const user = users.find((u) => u.username === username && u.password === password);
        if (user) {
            localStorage.setItem("currentUser", username);
            window.location.href = "quiz.html";
        } else {
            alert("Invalid credentials!");
        }
    });
}

// ==========================
// ADMIN PANEL LOGIC
// ==========================
const addQuestionForm = document.getElementById("addQuestionForm");
const questionList = document.getElementById("questionList");

if (addQuestionForm) {
    // Ensure only admin can access
    if (localStorage.getItem("currentUser") !== "admin") {
        alert("Unauthorized access!");
        window.location.href = "index.html";
    }

    // Display existing questions
    function renderQuestions() {
        questionList.innerHTML = "";
        quizData = JSON.parse(localStorage.getItem("quizData"));
        quizData.forEach((q, index) => {
            const li = document.createElement("li");
            li.innerHTML = `
                <strong>${q.question}</strong>
                <button onclick="deleteQuestion(${index})" style="margin-left:10px; background:red; color:white;">Delete</button>
            `;
            questionList.appendChild(li);
        });
    }

    renderQuestions();

    // Add new question
    addQuestionForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const newQuestion = {
            question: document.getElementById("question").value,
            a: document.getElementById("optionA").value,
            b: document.getElementById("optionB").value,
            c: document.getElementById("optionC").value,
            d: document.getElementById("optionD").value,
            correct: document.getElementById("correct").value.toLowerCase(),
        };

        quizData.push(newQuestion);
        localStorage.setItem("quizData", JSON.stringify(quizData));
        alert("Question added successfully!");
        renderQuestions();
        addQuestionForm.reset();
    });

    window.deleteQuestion = function (index) {
        quizData.splice(index, 1);
        localStorage.setItem("quizData", JSON.stringify(quizData));
        renderQuestions();
    };
}

// ==========================
// QUIZ LOGIC + TIMER
// ==========================
const quiz = document.getElementById("quiz");
if (quiz) {
    const answerEls = document.querySelectorAll(".answer");
    const questionEl = document.getElementById("question");
    const a_text = document.getElementById("a_text");
    const b_text = document.getElementById("b_text");
    const c_text = document.getElementById("c_text");
    const d_text = document.getElementById("d_text");
    const submitBtn = document.getElementById("submit");
    const timerEl = document.getElementById("timer");

    let currentQuiz = 0;
    let score = 0;
    let time = 60; // Total quiz time (1 min)
    let timer;

    function startTimer() {
        timer = setInterval(() => {
            let minutes = Math.floor(time / 60);
            let seconds = time % 60;
            timerEl.textContent = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
            time--;

            if (time < 0) {
                clearInterval(timer);
                endQuiz();
            }
        }, 1000);
    }

    function loadQuiz() {
        deselectAnswers();
        const currentQuizData = quizData[currentQuiz];
        questionEl.innerText = currentQuizData.question;
        a_text.innerText = currentQuizData.a;
        b_text.innerText = currentQuizData.b;
        c_text.innerText = currentQuizData.c;
        d_text.innerText = currentQuizData.d;
    }

    function deselectAnswers() {
        answerEls.forEach((el) => (el.checked = false));
    }

    function getSelected() {
        let answer;
        answerEls.forEach((el) => {
            if (el.checked) {
                answer = el.id;
            }
        });
        return answer;
    }

    let userAnswers = []; // ✅ Store user's selected answers

submitBtn.addEventListener("click", () => {
    const answer = getSelected();
    if (answer) {
        // Store user's answer
        userAnswers.push(answer);

        if (answer === quizData[currentQuiz].correct) {
            score++;
        }

        currentQuiz++;
        if (currentQuiz < quizData.length) {
            loadQuiz();
        } else {
            endQuiz();
        }
    } else {
        alert("Please select an answer!");
    }
});


    function endQuiz() {
    clearInterval(timer);

    let resultsHTML = `
        <h2>You answered ${score}/${quizData.length} questions correctly</h2>
        <h3>Review Your Answers:</h3>
        <ul style="list-style:none; padding:0;">
    `;

    quizData.forEach((q, index) => {
        const userAnswer = userAnswers[index];
        const correctAnswer = q.correct;

        resultsHTML += `
            <li style="margin-bottom:15px; padding:10px; border:1px solid #ccc; border-radius:8px;">
                <strong>Q${index + 1}: ${q.question}</strong><br>
                <span style="color:${userAnswer === correctAnswer ? 'green' : 'red'};">
                    Your Answer: ${q[userAnswer]}
                </span><br>
                <span style="color:green;">
                    Correct Answer: ${q[correctAnswer]}
                </span>
            </li>
        `;
    });

    resultsHTML += `
        </ul>
        <button onclick="location.reload()">Retry Quiz</button>
        <button onclick="logout()">Logout</button>
    `;

    quiz.innerHTML = resultsHTML;
}


    window.logout = function () {
        localStorage.removeItem("currentUser");
        window.location.href = "index.html";
    };

    loadQuiz();
    startTimer();
}
