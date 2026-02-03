async function loadChat() {
    const res = await fetch("/api/chat");
    const posts = await res.json();
  
    const container = document.getElementById("posts");
    container.innerHTML = "";
  
    posts.forEach(post => {
      const div = document.createElement("div");
      div.className = "post";
  
      div.innerHTML = `
        <strong>${post.author}</strong>
        <div class="small">${post.date}</div>
        <p>${post.text}</p>
        <button onclick="deletePost(${post.id})">Delete</button>
  
        <input placeholder="Your name" id="cname-${post.id}">
        <input placeholder="Comment..." id="ctext-${post.id}">
        <button onclick="addComment(${post.id})">Reply</button>
      `;
  
      post.comments.forEach(c => {
        const cdiv = document.createElement("div");
        cdiv.className = "comment";
        cdiv.innerHTML = `
          <strong>${c.author}</strong>
          <span class="small">${c.date}</span>
          <p>${c.text}</p>
          <button onclick="deleteComment(${post.id}, ${c.id})">Delete</button>
        `;
        div.appendChild(cdiv);
      });
  
      container.appendChild(div);
    });
  }
  
  async function addPost() {
    const author = postName.value;
    const text = postText.value;
  
    await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, text })
    });
  
    postText.value = "";
    loadChat();
  }
  
  async function addComment(postId) {
    const author = document.getElementById(`cname-${postId}`).value;
    const text = document.getElementById(`ctext-${postId}`).value;
  
    await fetch(`/api/chat/${postId}/comment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author, text })
    });
  
    loadChat();
  }
  
  async function deletePost(id) {
    await fetch(`/api/chat/${id}`, { method: "DELETE" });
    loadChat();
  }
  
  async function deleteComment(postId, commentId) {
    await fetch(`/api/chat/${postId}/comment/${commentId}`, {
      method: "DELETE"
    });
    loadChat();
  }
  
  loadChat();



  const chat = document.getElementById("chat");
const currentUser = localStorage.getItem("username");

// Load chat
async function loadChat() {
  const res = await fetch("/api/chat");
  const posts = await res.json();

  chat.innerHTML = "";

  posts.forEach(post => {
    const postDiv = document.createElement("div");
    postDiv.className = "chat-post";

    postDiv.innerHTML = `
      <strong>${post.author}</strong>
      <p class="post-text">${post.text}</p>

      ${post.author === currentUser ? `
        <button class="edit-post">Edit</button>
        <button class="delete-post">Delete</button>
      ` : ""}

      <div class="comments"></div>

      <input class="comment-input" placeholder="Write a comment">
      <button class="comment-btn">Reply</button>
    `;

    // ----- EDIT POST -----
    postDiv.querySelector(".edit-post")?.addEventListener("click", async () => {
      const newText = prompt("Edit post:", post.text);
      if (!newText) return;

      await fetch(`/api/chat/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: newText,
          author: currentUser
        })
      });

      loadChat();
    });

    // ----- DELETE POST -----
    postDiv.querySelector(".delete-post")?.addEventListener("click", async () => {
      await fetch(`/api/chat/${post.id}`, { method: "DELETE" });
      loadChat();
    });

    // ----- COMMENTS -----
    const commentsDiv = postDiv.querySelector(".comments");

    post.comments.forEach(comment => {
      const cDiv = document.createElement("div");
      cDiv.className = "comment";

      cDiv.innerHTML = `
        <strong>${comment.author}</strong>
        <span class="comment-text">${comment.text}</span>

        ${comment.author === currentUser ? `
          <button class="edit-comment">Edit</button>
          <button class="delete-comment">Delete</button>
        ` : ""}
      `;

      // ✏️ EDIT COMMENT
      cDiv.querySelector(".edit-comment")?.addEventListener("click", async () => {
        const newText = prompt("Edit comment:", comment.text);
        if (!newText) return;

        await fetch(`/api/chat/${post.id}/comment/${comment.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: newText,
            author: currentUser
          })
        });

        loadChat();
      });

      // 🗑 DELETE COMMENT
      cDiv.querySelector(".delete-comment")?.addEventListener("click", async () => {
        await fetch(`/api/chat/${post.id}/comment/${comment.id}`, {
          method: "DELETE"
        });
        loadChat();
      });

      commentsDiv.appendChild(cDiv);
    });

    // ----- ADD COMMENT -----
    postDiv.querySelector(".comment-btn").addEventListener("click", async () => {
      const input = postDiv.querySelector(".comment-input");
      if (!input.value.trim()) return;

      await fetch(`/api/chat/${post.id}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: currentUser,
          text: input.value
        })
      });

      input.value = "";
      loadChat();
    });

    chat.appendChild(postDiv);
  });
}

loadChat();