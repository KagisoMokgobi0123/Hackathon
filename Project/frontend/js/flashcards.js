const user_id = localStorage.getItem("user_id");
const API = "http://127.0.0.1:5000";

if (!user_id) {
  window.location.href = "login.html";
}

// Load flashcards on page load
window.onload = function () {
  loadFlashcards();
};

function loadFlashcards() {
  fetch(`${API}/flashcards/${user_id}`)
    .then(res => res.json())
    .then(cards => {
      const list = document.getElementById("flashcard-list");
      list.innerHTML = "";

      if (cards.length === 0) {
        list.innerHTML = "<p>No flashcards yet.</p>";
        return;
      }

      cards.forEach(card => {
        const cardDiv = document.createElement("div");
        cardDiv.className = "card mb-2";
        cardDiv.innerHTML = `
          <div class="card-body">
            <h5 class="card-title">Q: ${card.question}</h5>
            <p class="card-text">A: ${card.answer}</p>
            <button class="btn btn-sm btn-warning me-2" onclick="editFlashcard(${card.id}, '${card.question}', '${card.answer}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteFlashcard(${card.id})">Delete</button>
          </div>
        `;
        list.appendChild(cardDiv);
      });
    });
}

function addFlashcard() {
  const question = document.getElementById("question").value.trim();
  const answer = document.getElementById("answer").value.trim();

  if (!question || !answer) {
    alert("Please fill in both question and answer.");
    return;
  }

  fetch(`${API}/flashcards`, {
    method: "POST",
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id, question, answer })
  })
  .then(res => res.json())
  .then(() => {
    document.getElementById("question").value = "";
    document.getElementById("answer").value = "";
    loadFlashcards();
  });
}

function deleteFlashcard(card_id) {
  if (!confirm("Are you sure you want to delete this flashcard?")) return;

  fetch(`${API}/flashcards/${card_id}`, {
    method: "DELETE"
  })
  .then(() => loadFlashcards());
}

function editFlashcard(card_id, oldQuestion, oldAnswer) {
  const newQuestion = prompt("Edit Question:", oldQuestion);
  const newAnswer = prompt("Edit Answer:", oldAnswer);

  if (!newQuestion || !newAnswer) return;

  fetch(`${API}/flashcards/${card_id}`, {
    method: "PUT",
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: newQuestion, answer: newAnswer })
  })
  .then(() => loadFlashcards());
}

function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}
