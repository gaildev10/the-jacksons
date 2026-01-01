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