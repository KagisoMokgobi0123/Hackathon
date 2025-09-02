function signup() {
  const username = document.getElementById("signup-username").value;
  const password = document.getElementById("signup-password").value;

  fetch("http://127.0.0.1:5000/signup", {
    method: "POST",
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ username, password })
  })
  .then(res => res.json().then(data => ({status: res.status, body: data})))
  .then(result => {
    document.getElementById("signup-message").textContent = result.body.message;
    if (result.status === 201) {
      setTimeout(() => window.location.href = "login.html", 1000);
    }
  });
}
