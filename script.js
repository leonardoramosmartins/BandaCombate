const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
  siteNav.classList.toggle("is-open", !isOpen);
});

siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
    siteNav.classList.remove("is-open");
  }
});

function updateCountdown() {
  const now = new Date();
  const newYear = Date.UTC(2027, 0, 1, 3, 0, 0);
  const showEnd = Date.UTC(2027, 0, 1, 5, 0, 0);
  const countdownLabel = document.querySelector("#countdown-label");
  const countdownFoot = document.querySelector("#countdown-foot");
  const gigDescription = document.querySelector("#gig-description");
  let target = newYear;
  let phase = "before-midnight";

  if (now.getTime() >= showEnd) {
    phase = "ended";
  } else if (now.getTime() >= newYear) {
    phase = "show-running";
    target = showEnd;
  }

  if (phase === "show-running") {
    countdownLabel.textContent = "O SHOW ESTÁ ROLANDO";
    countdownFoot.textContent = "ATÉ AS 02:00 · PALHOÇA, SC";
    gigDescription.textContent = "A Banda Combat está no palco. E o show vai rolar até as 2 horas da madrugada.";
  } else if (phase === "ended") {
    countdownLabel.textContent = "SHOW ENCERRADO";
    countdownFoot.textContent = "ATÉ AS 02:00 · PALHOÇA, SC";
    gigDescription.textContent = "A Banda Combat mostrou a noite até as 2 horas da madrugada. Obrigado por estar com a gente!";
  } else {
    countdownLabel.textContent = "A CONTAGEM JÁ COMEÇOU";
    countdownFoot.textContent = "ATÉ 2027 · PALHOÇA, SC";
    gigDescription.textContent = "A Banda Combat chega junto na programação de Réveillon do Parque/Aterro da Barra do Aririú. Bora começar o ano do jeito certo?";
  }

  const remaining = phase === "ended" ? 0 : Math.max(0, target - now.getTime());
  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  document.querySelector("#days").textContent = String(days).padStart(2, "0");
  document.querySelector("#hours").textContent = String(hours).padStart(2, "0");
  document.querySelector("#minutes").textContent = String(minutes).padStart(2, "0");
  document.querySelector("#seconds").textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

const galleryGrid = document.querySelector("#gallery-grid");
const galleryLightbox = document.querySelector("#gallery-lightbox");
const galleryLightboxImage = document.querySelector("#gallery-lightbox-image");
const galleryLightboxClose = document.querySelector(".gallery-lightbox-close");
const galleryLightboxPrev = document.querySelector(".gallery-lightbox-prev");
const galleryLightboxNext = document.querySelector(".gallery-lightbox-next");
const galleryLightboxCounter = document.querySelector(".gallery-lightbox-counter");
let currentGalleryIndex = 0;

function galleryMediaUrl(fileName) {
  return `images/${encodeURIComponent(fileName)}`;
}

const galleryImages = Array.from(
  { length: 93 },
  (_, index) => `gallery-${String(index + 1).padStart(3, "0")}.jpeg`
);

function showGalleryImage(index) {
  currentGalleryIndex = (index + galleryImages.length) % galleryImages.length;
  const fileName = galleryImages[currentGalleryIndex];

  galleryLightboxImage.src = galleryMediaUrl(fileName);
  galleryLightboxImage.alt = `Banda Combate — registro ${currentGalleryIndex + 1}`;
  galleryLightboxCounter.textContent = `${String(currentGalleryIndex + 1).padStart(2, "0")} / ${String(galleryImages.length).padStart(2, "0")}`;
}

galleryImages.forEach((fileName, index) => {
  const button = document.createElement("button");
  button.className = "gallery-item";
  button.type = "button";
  button.setAttribute("aria-label", `Ampliar foto ${index + 1} da Banda Combate`);

  const image = document.createElement("img");
  image.src = galleryMediaUrl(fileName);
  image.alt = `Banda Combate — registro ${index + 1}`;
  image.loading = "lazy";
  image.addEventListener("error", () => button.remove());
  button.appendChild(image);

  button.addEventListener("click", () => {
    showGalleryImage(index);
    galleryLightbox.showModal();
  });

  galleryGrid.appendChild(button);
});

[
  "gallery-video.mp4"
].forEach((fileName) => {
  const videoWrap = document.createElement("div");
  videoWrap.className = "gallery-item gallery-video";

  const video = document.createElement("video");
  video.src = galleryMediaUrl(fileName);
  video.controls = true;
  video.preload = "metadata";
  video.setAttribute("aria-label", "Vídeo da Banda Combate");
  videoWrap.appendChild(video);
  galleryGrid.appendChild(videoWrap);
});

galleryLightboxClose.addEventListener("click", () => galleryLightbox.close());
galleryLightboxPrev.addEventListener("click", () => showGalleryImage(currentGalleryIndex - 1));
galleryLightboxNext.addEventListener("click", () => showGalleryImage(currentGalleryIndex + 1));

galleryLightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    showGalleryImage(currentGalleryIndex - 1);
  }
  if (event.key === "ArrowRight") {
    showGalleryImage(currentGalleryIndex + 1);
  }
});

let galleryTouchStartX = 0;

galleryLightbox.addEventListener("touchstart", (event) => {
  galleryTouchStartX = event.changedTouches[0].clientX;
}, { passive: true });

galleryLightbox.addEventListener("touchend", (event) => {
  const touchDistance = event.changedTouches[0].clientX - galleryTouchStartX;
  if (Math.abs(touchDistance) > 50) {
    showGalleryImage(currentGalleryIndex + (touchDistance < 0 ? 1 : -1));
  }
}, { passive: true });

galleryLightbox.addEventListener("click", (event) => {
  if (event.target === galleryLightbox) {
    galleryLightbox.close();
  }
});
