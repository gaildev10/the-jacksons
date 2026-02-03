let menuIcon = document.querySelector('#menu-icon');
let navbar  = document.querySelector('.navbar');

menuIcon.onclick = () => {
  menuIcon.classList.toggle('bx-x')
  navbar.classList.toggle('active');
}


const loginScreen = document.getElementById("loginScreen");
const app = document.getElementById("app");
const loginBtn = document.getElementById("loginBtn");
const loginName = document.getElementById("loginName");
const currentUser = localStorage.getItem("username");
const isAdmin = currentUser === "Gail Giles";
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("username");
  clearTimeout(inactivityTimer);

  // Optional: clear inputs
  document.getElementById("loginName").value = "";

  // Show login / hide app
  document.getElementById("loginScreen").style.display = "flex";
  document.getElementById("app").style.display = "none";
});


function checkLogin() {
  const user = localStorage.getItem("username");

  if (user) {
    loginScreen.style.display = "none";
    app.style.display = "block";
  } else {
    loginScreen.style.display = "flex";
    app.style.display = "none";
  }
}

loginBtn.addEventListener("click", () => {
  const name = loginName.value.trim();
  if (!name) return alert("Enter a name");

  localStorage.setItem("username", name);
  checkLogin();
  startInactivityWatch();
});

checkLogin();



// ===== AUTO-LOGOUT ON INACTIVITY =====
const INACTIVITY_LIMIT = 20 * 60 * 1000; // 20 minutes
let inactivityTimer;

// Reset timer on activity
function resetInactivityTimer() {
  clearTimeout(inactivityTimer);

  inactivityTimer = setTimeout(() => {
    alert("You were logged out due to inactivity.");
    logoutUser();
  }, INACTIVITY_LIMIT);
}

// Logout helper
function logoutUser() {
  localStorage.removeItem("username");

  document.getElementById("loginScreen").style.display = "flex";
  document.getElementById("app").style.display = "none";
}

// Listen for activity
["click", "mousemove", "keydown", "touchstart"].forEach(event => {
  document.addEventListener(event, resetInactivityTimer);
});

// Start timer when logged in
function startInactivityWatch() {
  resetInactivityTimer();
}




