
const userList = document.getElementById("userList");
const statusMessage = document.getElementById("statusMessage");
const searchInput = document.getElementById("searchInput");
const refreshButton = document.getElementById("refreshButton");

const totalUsersElement = document.getElementById("totalUsers");
const averageCorrectElement = document.getElementById("averageCorrect");
const completedUsersElement = document.getElementById("completedUsers");
const visibleUsersElement = document.getElementById("visibleUsers");

let users = [];

async function loadUsers() {
    refreshButton.disabled = true;
    statusMessage.className = "status-message";
    statusMessage.textContent = "Benutzer werden geladen ...";
    userList.replaceChildren();

    try {
        const response = await fetch("/admin/data/users");

        if (response.status === 403) {
            window.location.href = "/";
            return;
        }

        if (!response.ok) {
            throw new Error("Benutzer konnten nicht geladen werden.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Ungültiges Datenformat vom Server.");
        }

        users = data;
        updateStatistics();
        renderUsers();
    } catch (error) {
        console.error("Error loading users:", error);

        statusMessage.className = "status-message error";
        statusMessage.textContent =
            "Die Benutzer konnten nicht geladen werden. Bitte versuche es erneut.";

        totalUsersElement.textContent = "–";
        averageCorrectElement.textContent = "–";
        completedUsersElement.textContent = "–";
        visibleUsersElement.textContent = "0 Benutzer";
    } finally {
        refreshButton.disabled = false;
    }
}

function getQuestionId(user) {
    const qid = Number(user.qid);
    return Number.isFinite(qid)
        ? Math.max(0, Math.min(14, Math.trunc(qid)))
        : 0;
}

function getCorrect(user) {
    const correct = Number(user.correct);
    return Number.isFinite(correct) ? correct : 0;
}

function formatDuration(milliseconds) {
    const ms = Number(milliseconds);

    if (!Number.isFinite(ms) || ms <= 0) {
        return null;
    }

    const totalSeconds = ms / 1000;

    if (totalSeconds < 60) {
        return `${totalSeconds.toFixed(2)} s`;
    }

    const totalMinutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);

    if (totalMinutes < 60) {
        return `${totalMinutes} min ${seconds} s`;
    }

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hours} h ${minutes} min`;
}

function updateStatistics() {
    const total = users.length;

    const correctTotal = users.reduce(
        (sum, user) => sum + getCorrect(user),
        0
    );

    const completed = users.filter(
        user => getQuestionId(user) === 14
    ).length;

    totalUsersElement.textContent = total;
    averageCorrectElement.textContent = total
        ? `${(correctTotal / total).toFixed(1)} / 15`
        : "0 / 15";
    completedUsersElement.textContent = completed;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function createUserCard(user) {
    const card = createElement("article", "user-card");

    const main = createElement("div", "user-main");
    const identity = createElement("div", "user-identity");

    const name = String(user.name ?? "Unbekannt");
    const qid = getQuestionId(user);
    const correct = getCorrect(user);

    const avatar = createElement(
        "div",
        "user-avatar",
        name.trim().charAt(0) || "?"
    );
    avatar.setAttribute("aria-hidden", "true");

    const identityText = createElement("div");
    identityText.append(
        createElement("h3", "user-name", name),
        createElement("div", "user-meta", `Benutzer · Frage-ID ${qid}`)
    );

    identity.append(avatar, identityText);
    main.append(identity);

    // Progress: qid 0 means question 1; qid 14 means question 15.
    const progressPercent = ((qid + 1) / 15) * 100;

    const progressHeading = createElement("div", "progress-heading");
    progressHeading.append(
        createElement(
            "span",
            "progress-label",
            qid === 14
                ? "Quiz abgeschlossen"
                : `Aktuelle Frage: ${qid + 1} von 15`
        ),
        createElement(
            "span",
            "progress-percent",
            `${Math.round(progressPercent)}%`
        )
    );

    const progressTrack = createElement("div", "progress-track");
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", `Fortschritt für ${name}`);
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", "15");
    progressTrack.setAttribute("aria-valuenow", String(qid + 1));

    const progressFill = createElement(
        "div",
        `progress-fill${qid === 14 ? " complete" : ""}`
    );
    progressFill.style.width = `${progressPercent}%`;

    progressTrack.append(progressFill);

    main.append(progressHeading, progressTrack);

    const speed = formatDuration(user.speed);

    if (speed !== null) {
        const speedElement = createElement("div", "user-speed");
        speedElement.append(
            document.createTextNode("◷ Zeit: "),
            createElement("strong", "", speed)
        );
        main.append(speedElement);
    }

    const score = createElement("aside", "user-score");
    const scoreNumber = createElement("strong", "score-number");

    scoreNumber.append(
        document.createTextNode(String(correct)),
        createElement("span", "score-total", " / 15")
    );

    score.append(
        scoreNumber,
        createElement("span", "score-label", "Richtige Antworten")
    );

    const badge = createElement(
        "span",
        `score-badge${correct >= 12 ? " high" : ""}`,
        `${Math.round((correct / 15) * 100)}% richtig`
    );

    score.append(badge);
    card.append(main, score);

    return card;
}

function sortUsers(users) {
    return [...users].sort((a, b) => {
        // First: most correct answers wins
        const correctDifference = getCorrect(b) - getCorrect(a);

        if (correctDifference !== 0) {
            return correctDifference;
        }

        // Second: lower completion time wins
        const speedA = Number(a.speed) || Infinity;
        const speedB = Number(b.speed) || Infinity;

        return speedA - speedB;
    });
}

function renderUsers() {
    const query = searchInput.value.trim().toLocaleLowerCase("de");

    const filteredUsers = sortUsers(users).filter(user =>
        String(user.name ?? "")
            .toLocaleLowerCase("de")
            .includes(query)
    );

    userList.replaceChildren();

    visibleUsersElement.textContent =
        `${filteredUsers.length} ${filteredUsers.length === 1 ? "Benutzer" : "Benutzer"}`;

    if (filteredUsers.length === 0) {
        statusMessage.className = "status-message";
        statusMessage.textContent = users.length === 0
            ? "Es sind noch keine Benutzer vorhanden."
            : "Keine Benutzer für diese Suche gefunden.";
        return;
    }

    statusMessage.textContent = "";

    const fragment = document.createDocumentFragment();

    filteredUsers.forEach((user, index) => {
        const card = createUserCard(user);

        // Show the user's rank
        const rank = document.createElement("div");
        rank.className = "user-rank";
        rank.textContent = `#${index + 1}`;
        rank.setAttribute("aria-label", `Platz ${index + 1}`);

        card.prepend(rank);
        fragment.append(card);
    });

    userList.append(fragment);
}

searchInput.addEventListener("input", renderUsers);
refreshButton.addEventListener("click", loadUsers);

loadUsers();


const _csrf_token = document.querySelector('meta[name="_csrf"]').content;
const _csrf_header = document.querySelector('meta[name="_csrf_header"]').content;


document.getElementById("participateButton").addEventListener("click", () => {
    window.location.href = "/";
});

document.getElementById("logoutButton").addEventListener("click", async () => {
    const button = document.getElementById("logoutButton");
    button.disabled = true;

    try {
        const response = await fetch("/admin/logout", {
            method: "POST",
            headers: { [_csrf_header]: _csrf_token },
        });

        if (response.ok || response.redirected) {
            window.location.href = "/admin/login";
            return;
        }

        throw new Error("Logout failed");
    } catch (error) {
        console.error(error);
        button.disabled = false;
        alert("Logout fehlgeschlagen. Bitte versuche es erneut.");
    }
});