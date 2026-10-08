const token = document.querySelector('meta[name="_csrf"]').content;
const header = document.querySelector('meta[name="_csrf_header"]').content;


async function loadQuestion() {
    const response = await fetch("/question/get");
    if (!response.ok) {
        if (response.status === 403) {
            window.location.href = "/";
            return;
        }
        throw new Error("Could not load question");
    }
    loadQuestionPage(response);
}
async function loadQuestionPage(response) {
    const question = await response.json();
    document.getElementById("question").textContent = question.question;
    document.getElementById("detail").textContent = question.detail;
    const answersContainer = document.getElementById("answers");
    answersContainer.innerHTML = "";
    for (let i = 0; i < question.answers.length; i++) {
        if (question.answers[i] == null) {
            continue;
        }
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = question.answers[i];
        button.addEventListener("click", function () {
            answer(i);
        });
        answersContainer.appendChild(button);
    }
}
async function answer(answer) {
    console.log("Selected answer:", answer);
    const response = await fetch("/question/answer", {
           method: "POST",
           headers: { "Content-Type": "application/json", [header]: token },
           body: JSON.stringify({ answer })
         });
    if (!response.ok) {
        if (response.status === 403) {
            window.location.href = "/";
            return;
        }
        throw new Error("Could not load question");
    }
    loadQuestionPage(response);
}
loadQuestion();