// ===============================
// CONFIG
// ===============================
const API_BASE = "https://my-restaurant-web-application.onrender.com";

// ===============================
// TOKEN HELPERS
// ===============================
function saveToken(token) {
  localStorage.setItem("token", token);
}

function getToken() {
  return localStorage.getItem("token");
}

function logout() {
  localStorage.removeItem("token");
  alert("Logged out successfully");
  window.location.reload();
}

// ===============================
// SIGNUP
// ===============================
async function signup(event) {
  event.preventDefault();

  const data = {
    fname: document.getElementById("fname").value,
    lname: document.getElementById("lname").value,
    phone: document.getElementById("phone").value,
    address: document.getElementById("address").value,
    email: document.getElementById("email").value,
    password: document.getElementById("password").value,
  };

  try {
    const res = await fetch(`${API_BASE}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (result.error) {
      alert(result.error);
      return;
    }

    saveToken(result.token);
    alert("Signup successful!");
  } catch (err) {
    console.error(err);
    alert("Signup failed");
  }
}

// ===============================
// LOGIN
// ===============================
async function login(event) {
  event.preventDefault();

  const data = {
    email: document.getElementById("login-email").value,
    password: document.getElementById("login-password").value,
  };

  try {
    const res = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (result.error) {
      alert(result.error);
      return;
    }

    saveToken(result.token);
    alert("Login successful!");
  } catch (err) {
    console.error(err);
    alert("Login failed");
  }
}

// ===============================
// PROFILE (JWT PROTECTED)
// ===============================
async function loadProfile() {
  const token = getToken();
  if (!token) return;

  try {
    const res = await fetch(`${API_BASE}/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await res.json();

    if (result.error) {
      alert("Session expired. Please login again.");
      logout();
      return;
    }

    document.getElementById("profile").innerText =
      "Welcome " + (result.user.fname || result.user.name);
  } catch (err) {
    console.error(err);
  }
}

// ===============================
// GOOGLE LOGIN
// ===============================
function handleGoogleLogin(response) {
  fetch(`${API_BASE}/verify-google-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential: response.credential }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.error) {
        alert("Google login failed");
        return;
      }

      saveToken(data.token);
      alert("Google login successful!");
    })
    .catch((err) => {
      console.error(err);
      alert("Google login error");
    });
}

// ===============================
// INIT
// ===============================
window.onload = () => {
  loadProfile();
};
