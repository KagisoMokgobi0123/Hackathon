window.onload = () => {
  if (localStorage.getItem("loggedIn") !== "true") {
    window.location.href = "login.html";
  }

  const username = localStorage.getItem("username");
  document.querySelector(".main-content h2").textContent = `Welcome, ${username}!`;
};

function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}
