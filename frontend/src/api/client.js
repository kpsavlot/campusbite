const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// the backend sends errors in two shapes, so turn both into one readable message
function getMessage(data) {
  if (data && typeof data.detail === "string") {
    return data.detail;
  }
  if (data && Array.isArray(data.detail)) {
    return data.detail.map((item) => item.msg).join(". ");
  }
  return "Something went wrong. Please try again.";
}

export async function api(path, options = {}) {
  const token = localStorage.getItem("token");

  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  let response;
  try {
    response = await fetch(BASE_URL + path, { ...options, headers });
  } catch (error) {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    // an expired or invalid token: log out (a wrong password is also 401, so skip login)
    if (response.status === 401 && path !== "/auth/login") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
    }
    throw new Error(getMessage(data));
  }

  return data;
}