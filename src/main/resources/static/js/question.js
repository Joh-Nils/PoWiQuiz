
const token = document.querySelector('meta[name="_csrf"]').content;
const header = document.querySelector('meta[name="_csrf_header"]').content;

const TOTAL_QUESTIONS = 15;
const PROGRESS_KEY = "cduQuizAnswered";

let answeredCount = Number(sessionStorage.getItem(PROGRESS_KEY)) || 0;
let submitting = false;

function updateProgress() {
    answeredCount = Math.max(0, Math.min(TOTAL_QUESTIONS, answeredCount));

    const percent = (answeredCount / TOTAL_QUESTIONS) * 100;
    const progress = document.getElementById("quizProgress");
    const fill = document.getElementById("quizProgressFill");
    const text = document.getElementById("progressText");
    const counter = document.getElementById("questionCounter");

    progress.setAttribute("aria-valuenow", String(answeredCount));
    fill.style.width = `${percent}%`;
    text.textContent = `${answeredCount} von ${TOTAL_QUESTIONS} beantwortet`;
    counter.textContent = `Frage ${Math.min(answeredCount + 1, TOTAL_QUESTIONS)} von ${TOTAL_QUESTIONS}`;
}

async function loadQuestion() {
    try {
        const response = await fetch("/question/get");

        if (!response.ok) {
            if (response.status === 403) {
                window.location.href = "/";
                return;
            }
            throw new Error("Could not load question");
        }

        await loadQuestionPage(response);
    } catch (error) {
        console.error(error);
        showQuestionError("Die Frage konnte nicht geladen werden. Bitte lade die Seite neu.");
    }
}

async function loadQuestionPage(response) {
    const question = await response.json();

    document.getElementById("question").textContent = question.question;

    const detail = document.getElementById("detail");
    detail.textContent = question.detail ?? "";
    detail.hidden = !question.detail;

    const answersContainer = document.getElementById("answers");
    answersContainer.replaceChildren();

    for (let i = 0; i < question.answers.length; i++) {
        if (question.answers[i] == null) continue;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "answer-button";
        button.textContent = question.answers[i];
        button.addEventListener("click", () => submitAnswer(i, answersContainer));
        answersContainer.appendChild(button);
    }

    updateProgress();
}

async function submitAnswer(selectedIndex, answersContainer) {
    if (submitting) return;
    submitting = true;

    const buttons = answersContainer.querySelectorAll("button");
    buttons.forEach(button => {
        button.disabled = true;
    });

    try {
        const response = await fetch("/question/answer", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                [header]: token
            },
            body: JSON.stringify({ answer: selectedIndex + 1 })
        });

        if (response.redirected) {
            window.location.href = response.url;
            return;
        }

        if (!response.ok) {
            if (response.status === 403) {
                window.location.href = "/";
                return;
            }
            throw new Error("Could not submit answer");
        }

        answeredCount = Math.min(TOTAL_QUESTIONS, answeredCount + 1);
        sessionStorage.setItem(PROGRESS_KEY, String(answeredCount));

        await loadQuestionPage(response);
    } catch (error) {
        console.error(error);
        showQuestionError("Deine Antwort konnte nicht übermittelt werden. Bitte versuche es erneut.");
        buttons.forEach(button => {
            button.disabled = false;
        });
    } finally {
        submitting = false;
    }
}

function showQuestionError(message) {
    const detail = document.getElementById("detail");
    detail.hidden = false;
    detail.textContent = message;
    detail.classList.add("question-error");
}

updateProgress();
loadQuestion();