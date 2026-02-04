const chat = document.getElementById("chat");
const postBtn = document.getElementById("postBtn");
const commentInput = document.getElementById("commentInput");

const username = localStorage.getItem("username");

// ---------------- LOAD ----------------
async function loadChat() {
  const res = await fetch("/api/chat");
  const posts = await res.json();
  chat.innerHTML = "";

  posts.forEach(post => {
    const div = document.createElement("div");

    div.innerHTML = `
      <div class="message">
        <img src="images/default.png" class="avatar">
        <div class="box">
          <div class="name">${post.author}</div>
          ${post.text}
        </div>
      </div>

      <div class="actions">
        ${post.author === username ? `
          <button onclick="editPost(${post.id})">Edit</button>
          <button onclick="deletePost(${post.id})">Delete</button>
        ` : ""}
        <button onclick="reply(${post.id})">Reply</button>
      </div>

      ${post.replies.map(r => `
        <div class="reply ${r.author === post.author ? "owner" : "other"}">
          <img src="images/default.png" class="avatar">
          <div class="box">
            <div class="name">${r.author}</div>
            ${r.text}
          </div>
        </div>

        <div class="reply-actions">
          ${r.author === username ? `
            <button onclick="editReply(${post.id}, ${r.id})">Edit</button>
            <button onclick="deleteReply(${post.id}, ${r.id})">Delete</button>
          ` : ""}
          <button onclick="reply(${post.id})">Reply</button>
        </div>
      `).join("")}
    `;

    chat.appendChild(div);
  });
}

// ---------------- ACTIONS ----------------
postBtn.onclick = async () => {
  if (!commentInput.value.trim()) return;

  await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      author: username,
      text: commentInput.value
    })
  });

  commentInput.value = "";
  loadChat();
};

async function editPost(id) {
  const text = prompt("Edit:");
  if (!text) return;

  await fetch(`/api/chat/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });

  loadChat();
}

// async function deletePost(id) {
//   await fetch(`/api/chat/${id}`, { method: "DELETE" });

  
//   loadChat();
// }

async function deletePost(id) {
  const confirmed = confirm(
    "Are you sure you want to delete this comment?\nThis action cannot be undone."
  );

  if (!confirmed) return;

  const res = await fetch(`/api/chat/${id}`, {
    method: "DELETE"
  });

  if (!res.ok) {
    alert("Failed to delete comment.");
    return;
  }

  loadChat();
}

async function reply(postId) {
  const text = prompt("Reply:");
  if (!text) return;

  await fetch(`/api/chat/${postId}/reply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      author: username,
      text
    })
  });

  loadChat();
}

async function editReply(postId, replyId) {
  const text = prompt("Edit reply:");
  if (!text) return;

  await fetch(`/api/chat/${postId}/reply/${replyId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });

  loadChat();
}

// async function deleteReply(postId, replyId) {
//   await fetch(`/api/chat/${postId}/reply/${replyId}`, {
//     method: "DELETE"
//   });

//   loadChat();
// }

async function deleteReply(postId, replyId) {
  const confirmed = confirm(
    "Are you sure you want to delete this reply?\nThis action cannot be undone."
  );

  if (!confirmed) return;

  const res = await fetch(
    `/api/chat/${postId}/reply/${replyId}`,
    { method: "DELETE" }
  );

  if (!res.ok) {
    alert("Failed to delete reply.");
    return;
  }

  loadChat();
}

// ---------------- INIT ----------------
loadChat();