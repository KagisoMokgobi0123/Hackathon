function login() {
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value.trim();
  const message = document.getElementById("login-message");

  if (!username || !password) {
    message.textContent = "Please enter username and password.";
    return;
  }

  fetch("http://127.0.0.1:5000/login", {
    method: "POST",
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  .then(res => res.json().then(data => ({ status: res.status, body: data })))
  .then(result => {
    message.textContent = result.body.message;
    if (result.status === 200) {
      message.style.color = "green";
      // Save user info
      localStorage.setItem("loggedIn", "true");
      localStorage.setItem("user_id", result.body.user_id);
      localStorage.setItem("username", result.body.username);
      localStorage.setItem("is_admin", result.body.is_admin);
      setTimeout(() => window.location.href = "dashboard.html", 1500);
    } else {
      message.style.color = "red";
    }
  })
  .catch(() => {
    message.textContent = "Server error.";
    message.style.color = "red";
  });
}
