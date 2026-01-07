const menuIcon = document.getElementById('menu-icon');
const navbar = document.querySelector('.navbar');

menuIcon.addEventListener('click', () => {
  navbar.classList.toggle('active');
});



// ===== ELEMENT REFERENCES =====
const gallery = document.getElementById("gallery");
const uploadBtn = document.getElementById("uploadBtn");

const modal = document.getElementById("imageModal");
const modalImg = document.getElementById("modalImg");
const closeModalBtn = document.getElementById("closeModal");

const progressContainer = document.getElementById("progressContainer");
const progressBar = document.getElementById("progressBar");

// ===== MODAL STATE =====
let currentIndex = 0;
let imageSources = [];

// ===== LOAD GALLERY =====
async function loadGallery() {
    const res = await fetch("/api/gallery");
    let items = await res.json();

    // Newest first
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
            <img src="${imgSrc}" alt="">
            <div class="image-info">
                <strong>${item.name || "Anonymous"}</strong><br>
                ${date}
            </div>
            <button class="edit-btn">Edit</button>
            <button class="delete-btn">Delete</button>
        `;

        const img = div.querySelector("img");
        img.addEventListener("click", () => openModal(index));

        div.querySelector(".delete-btn").addEventListener("click", async () => {
            await fetch(`/api/delete/${item.id}`, { method: "DELETE" });
            loadGallery();
        });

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

// ===== UPLOAD WITH PROGRESS BAR =====
uploadBtn.addEventListener("click", () => {
    const nameInput = document.getElementById("nameInput");
    const descriptionInput = document.getElementById("descriptionInput");
    const fileInput = document.getElementById("imageInput");

    const file = fileInput.files[0];
    if (!file) {
        alert("Please choose an image.");
        return;
    }

    const formData = new FormData();
    formData.append("name", nameInput.value);
    formData.append("description", descriptionInput.value);
    formData.append("image", file);

    progressContainer.style.display = "block";
    progressBar.style.width = "0%";

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload", true);

    xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
            const percent = (e.loaded / e.total) * 100;
            progressBar.style.width = percent + "%";
        }
    };

    xhr.onload = () => {
        if (xhr.status === 200) {
            // Clear inputs
            nameInput.value = "";
            descriptionInput.value = "";
            fileInput.value = "";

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

// ===== MODAL FUNCTIONS =====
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

modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
});

// ===== SWIPE SUPPORT (MOBILE) =====
let startX = 0;

modal.addEventListener("touchstart", (e) => {
    startX = e.touches[0].clientX;
});

modal.addEventListener("touchend", (e) => {
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;

    if (Math.abs(diff) > 50) {
        if (diff > 0) nextImage();
        else prevImage();
    }
});

// ===== KEYBOARD NAVIGATION =====
document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("show")) return;

    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowRight") nextImage();
    if (e.key === "ArrowLeft") prevImage();
});

function nextImage() {
    currentIndex = (currentIndex + 1) % imageSources.length;
    modalImg.src = imageSources[currentIndex];
}

function prevImage() {
    currentIndex =
        (currentIndex - 1 + imageSources.length) % imageSources.length;
    modalImg.src = imageSources[currentIndex];
}

// ===== INITIAL LOAD =====
loadGallery();