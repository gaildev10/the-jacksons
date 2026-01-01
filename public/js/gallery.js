// ===== ELEMENT REFERENCES =====
const gallery = document.getElementById("gallery");
const uploadBtn = document.getElementById("uploadBtn");

const modal = document.getElementById("imageModal");
const modalImg = document.getElementById("modalImg");
const closeModalBtn = document.getElementById("closeModal");

// ===== LOAD GALLERY =====
async function loadGallery() {
    const res = await fetch("/api/gallery");
    let items = await res.json();

    // ✅ SORT: newest first
    items.sort((a, b) => b.id - a.id);

    gallery.innerHTML = "";

    items.forEach(item => {
        const div = document.createElement("div");
        div.className = "gallery-item";

        const date = new Date(item.id).toLocaleDateString();

        div.innerHTML = `
            <img src="uploads/${item.filename}">
            <div class="image-info">
                <strong>${item.name || "Anonymous"}</strong><br>
                ${date}
            </div>
            <button class="edit-btn">Edit</button>
            <button class="delete-btn">Delete</button>
        `;

        const img = div.querySelector("img");
        img.addEventListener("click", () => openModal(img.src));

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
// ===== UPLOAD IMAGE =====
uploadBtn.addEventListener("click", async () => {
    const name = document.getElementById("nameInput").value;
    const description = document.getElementById("descriptionInput").value;
    const fileInput = document.getElementById("imageInput");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please choose an image.");
        return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("image", file);

    await fetch("/api/upload", {
        method: "POST",
        body: formData
    });

    fileInput.value = "";
    loadGallery();
});

// ===== MODAL FUNCTIONS =====
function openModal(src) {
    modalImg.src = src;
    modal.classList.add("show");
}

function closeModal() {
    modal.classList.remove("show");
    modalImg.src = "";
}

closeModalBtn.addEventListener("click", () => {
    closeModal();
});

modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeModal();
    }
});

// ===== INITIAL LOAD =====
loadGallery();

// ===== updated module =====

// let currentIndex = 0;
// let imageSources = [];

// // Modify openModal to track index
// function openModal(src) {
//     imageSources = Array.from(
//         document.querySelectorAll(".gallery-item img")
//     ).map(img => img.src);

//     currentIndex = imageSources.indexOf(src);

//     modalImg.src = src;
//     modal.classList.add("show");
// }

// // Swipe support
// let startX = 0;

// modal.addEventListener("touchstart", e => {
//     startX = e.touches[0].clientX;
// });

// modal.addEventListener("touchend", e => {
//     const endX = e.changedTouches[0].clientX;
//     const diff = startX - endX;

//     if (Math.abs(diff) > 50) {
//         if (diff > 0) nextImage();
//         else prevImage();
//     }
// });

// // Keyboard arrows (desktop bonus)
// document.addEventListener("keydown", e => {
//     if (!modal.classList.contains("show")) return;

//     if (e.key === "ArrowRight") nextImage();
//     if (e.key === "ArrowLeft") prevImage();
// });

// function nextImage() {
//     currentIndex = (currentIndex + 1) % imageSources.length;
//     modalImg.src = imageSources[currentIndex];
// }

// function prevImage() {
//     currentIndex =
//         (currentIndex - 1 + imageSources.length) % imageSources.length;
//     modalImg.src = imageSources[currentIndex];
// }