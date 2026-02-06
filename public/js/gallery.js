// ===== NAVBAR TOGGLE =====
const menuIcon = document.getElementById("menu-icon");
const navbar = document.querySelector(".navbar");

menuIcon.addEventListener("click", () => {
  navbar.classList.toggle("active");
});

// ===== ELEMENT REFERENCES =====
const gallery = document.getElementById("gallery");
const uploadForm = document.getElementById("uploadForm");

const modal = document.getElementById("imageModal");
const modalImg = document.getElementById("modalImg");
const closeModalBtn = document.getElementById("closeModal");
const modalPrevBtn = document.getElementById("modalPrev");
const modalNextBtn = document.getElementById("modalNext");

const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");

// ===== MODAL STATE =====
let currentIndex = 0;
let imageSources = [];

// ===== LOAD GALLERY =====
async function loadGallery() {
  const res = await fetch("/api/gallery");
  let items = await res.json();

  // newest first
  items.sort((a, b) => b.id - a.id);

  gallery.innerHTML = "";
  imageSources = [];

  items.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "gallery-item";

    const date = new Date(item.id).toLocaleDateString();
    const imgSrc = `uploads/${item.filename}`;
    imageSources.push(imgSrc);

    div.innerHTML = `
      <img src="${imgSrc}" class="gallery-image" alt="">
      <div class="image-info">
        <strong>${item.name || "Anonymous"}</strong><br>
        <span class="image-date">${date}</span>
        <p class="image-description">
          ${item.description || ""}
        </p>
      </div>
      <button class="edit-btn">Edit</button>
      <button class="delete-btn">Delete</button>
    `;

    // OPEN MODAL
    div.querySelector(".gallery-image").addEventListener("click", () => {
      openModal(index);
    });

    // DELETE
    div.querySelector(".delete-btn").addEventListener("click", async () => {
      const confirmed = confirm(
        "Are you sure you want to delete this photo?\nThis action cannot be undone."
      );
      if (!confirmed) return;

      const res = await fetch(`/api/delete/${item.id}`, {
        method: "DELETE"
      });

      if (!res.ok) {
        alert("Failed to delete image.");
        return;
      }

      loadGallery();
    });

    // EDIT
    div.querySelector(".edit-btn").addEventListener("click", async () => {
      const name = prompt("Edit name:", item.name);
      const description = prompt("Edit description:", item.description);

      if (name !== null && description !== null) {
        await fetch(`/api/edit/${item.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, description })
        });
        loadGallery();
      }
    });

    gallery.appendChild(div);
  });
}

// ===== UPLOAD WITH PROGRESS =====
uploadForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const fileInput = document.getElementById("imageInput");
  const file = fileInput.files[0];

  if (!file) {
    alert("Please choose an image.");
    return;
  }

  const formData = new FormData(uploadForm);

  progressContainer.style.display = "block";
  progressBar.style.width = "0%";

  const xhr = new XMLHttpRequest();
  xhr.open("POST", "/api/upload", true);

  xhr.upload.onprogress = (e) => {
    if (e.lengthComputable) {
      progressBar.style.width = (e.loaded / e.total) * 100 + "%";
    }
  };

  xhr.onload = () => {
    if (xhr.status === 200) {
      uploadForm.reset();
      progressBar.style.width = "100%";

      setTimeout(() => {
        progressContainer.style.display = "none";
      }, 400);

      loadGallery();
    } else {
      alert("Upload failed");
      progressContainer.style.display = "none";
    }
  };

  xhr.onerror = () => {
    alert("Upload error");
    progressContainer.style.display = "none";
  };

  xhr.send(formData);
});

// ===== MODAL =====
function openModal(index) {
  currentIndex = index;
  modalImg.src = imageSources[currentIndex];
  modal.classList.add("show");
}

function closeModal() {
  modal.classList.remove("show");
  modalImg.src = "";
}

closeModalBtn.addEventListener("click", closeModal);

// Prevent closing when clicking arrows or image
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

// ===== ARROW NAVIGATION =====
modalNextBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  nextImage();
});

modalPrevBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  prevImage();
});

// ===== IMAGE NAV FUNCTIONS =====
function nextImage() {
  currentIndex = (currentIndex + 1) % imageSources.length;
  modalImg.src = imageSources[currentIndex];
}

function prevImage() {
  currentIndex =
    (currentIndex - 1 + imageSources.length) % imageSources.length;
  modalImg.src = imageSources[currentIndex];
}

// ===== SWIPE SUPPORT =====
let startX = 0;

modal.addEventListener("touchstart", (e) => {
  startX = e.touches[0].clientX;
});

modal.addEventListener("touchend", (e) => {
  const endX = e.changedTouches[0].clientX;
  const diff = startX - endX;

  if (Math.abs(diff) > 50) {
    diff > 0 ? nextImage() : prevImage();
  }
});

// ===== KEYBOARD SUPPORT =====
document.addEventListener("keydown", (e) => {
  if (!modal.classList.contains("show")) return;

  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowRight") nextImage();
  if (e.key === "ArrowLeft") prevImage();
});

// ===== INITIAL LOAD =====
loadGallery();