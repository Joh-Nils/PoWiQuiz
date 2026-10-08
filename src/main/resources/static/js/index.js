const form = document.getElementById("authForm");
const responseMsg = document.getElementById("responseMsg");

const token = document.querySelector('meta[name="_csrf"]').content;
const header = document.querySelector('meta[name="_csrf_header"]').content;

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;

  try {
    const res = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", [header]: token },
      body: JSON.stringify({ username })
    });

    if (res.ok) {
        window.location.href = "/question";
    } else {
      responseMsg.style.color = "red";
      responseMsg.textContent = "Ein interner Fehler ist aufgetreten.";
    }
  } catch (error) {
    responseMsg.style.color = "red";
    responseMsg.textContent = "Server nicht erreichbar.";
    console.log(error);
  }
});