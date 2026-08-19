const API_BASE = "/api/food";

const form = document.getElementById("food-form");
const formMessage = document.getElementById("form-message");
const foodListEl = document.getElementById("food-list");
const refreshBtn = document.getElementById("refresh-btn");

async function loadFood() {
  foodListEl.innerHTML = `<p class="loading">Loading listings...</p>`;
  try {
    const res = await fetch(API_BASE);
    const items = await res.json();
    renderFood(items);
  } catch (err) {
    foodListEl.innerHTML = `<p class="message error">Could not load listings. Please try again.</p>`;
  }
}

function formatExpiry(iso) {
  if (!iso) return "No expiry set";
  const d = new Date(iso);
  return `Available until ${d.toLocaleString()}`;
}

function renderFood(items) {
  if (!items.length) {
    foodListEl.innerHTML = `<p class="loading">No food listed yet. Be the first to share!</p>`;
    return;
  }

  foodListEl.innerHTML = items
    .map((item) => `
      <div class="food-card ${item.claimed ? "claimed" : ""}">
        <span class="badge ${item.claimed ? "" : "available"}">
          ${item.claimed ? "Claimed" : "Available"}
        </span>
        <h3>${escapeHtml(item.title)}</h3>
        <div class="meta">📍 ${escapeHtml(item.location)} &nbsp;•&nbsp; 🍽️ ${escapeHtml(item.quantity)}</div>
        <div class="meta">⏰ ${formatExpiry(item.expiresAt)}</div>
        <div class="meta">Posted by ${escapeHtml(item.postedBy)} &nbsp;•&nbsp; 📞 ${escapeHtml(item.contact)}</div>
        ${item.notes ? `<div class="notes">📝 ${escapeHtml(item.notes)}</div>` : ""}
        <div class="actions">
          <button class="claim-btn" data-id="${item.id}" ${item.claimed ? "disabled" : ""}>
            ${item.claimed ? "Already Claimed" : "Claim This Food"}
          </button>
        </div>
      </div>
    `)
    .join("");

  document.querySelectorAll(".claim-btn").forEach((btn) => {
    btn.addEventListener("click", () => claimFood(btn.dataset.id));
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

async function claimFood(id) {
  try {
    const res = await fetch(`${API_BASE}/${id}/claim`, { method: "PATCH" });
    if (!res.ok) throw new Error();
    await loadFood();
  } catch (err) {
    alert("Could not claim this item. It may already be taken.");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formMessage.textContent = "";
  formMessage.className = "message";

  const payload = {
    title: document.getElementById("title").value.trim(),
    quantity: document.getElementById("quantity").value.trim(),
    location: document.getElementById("location").value.trim(),
    expiresAt: document.getElementById("expiresAt").value
      ? new Date(document.getElementById("expiresAt").value).toISOString()
      : null,
    postedBy: document.getElementById("postedBy").value.trim(),
    contact: document.getElementById("contact").value.trim(),
    notes: document.getElementById("notes").value.trim(),
  };

  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to post food.");
    }
    form.reset();
    formMessage.textContent = "Food posted! Thanks for reducing waste 🌱";
    formMessage.className = "message success";
    await loadFood();
  } catch (err) {
    formMessage.textContent = err.message;
    formMessage.className = "message error";
  }
});

refreshBtn.addEventListener("click", loadFood);

loadFood();
