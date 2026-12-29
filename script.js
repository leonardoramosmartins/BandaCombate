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
  const showStart = Date.UTC(2026, 11, 31, 23, 0, 0);
  const showEnd = Date.UTC(2027, 0, 1, 5, 0, 0);
  const countdownLabel = document.querySelector("#countdown-label");
  const countdownFoot = document.querySelector("#countdown-foot");
  const gigDescription = document.querySelector("#gig-description");
  let target = showStart;
  let remaining;

  if (now.getTime() >= showEnd) {
    remaining = 0;
    countdownLabel.textContent = "SHOW ENCERRADO";
    countdownFoot.textContent = "ATÉ AS 02:00 · PALHOÇA, SC";
    gigDescription.textContent = "A Banda Combat mostrou a noite até as 2 horas da madrugada.";
  } else if (now.getTime() >= showStart) {
    target = showEnd;
    remaining = Math.max(0, target - now.getTime());
    countdownLabel.textContent = "O SHOW ESTÁ ROLANDO";
    countdownFoot.textContent = "ATÉ AS 02:00 · PALHOÇA, SC";
    gigDescription.textContent = "A Banda Combat está no palco e o show vai até as 2 horas da madrugada.";
  } else {
    remaining = Math.max(0, target - now.getTime());
    countdownLabel.textContent = "CONTAGEM PARA O SHOW";
    countdownFoot.textContent = "31 DE DEZEMBRO · PALHOÇA, SC";
    gigDescription.textContent = "A Banda Combat chega junto na programação de Réveillon do Parque/Aterro da Barra do Aririú.";
  }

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

const bookingForm = document.querySelector("#booking-form");

if (bookingForm) {
  const startInput = bookingForm.querySelector('input[name="inicio"]');
  const endInput = bookingForm.querySelector('input[name="fim"]');
  const bookingStatus = document.querySelector("#booking-status");

  const validateTimeRange = () => {
    if (!startInput.value || !endInput.value) {
      endInput.setCustomValidity("");
      return true;
    }

    if (endInput.value <= startInput.value) {
      endInput.setCustomValidity("O horário de término deve ser posterior ao horário de início.");
      if (bookingStatus) {
        bookingStatus.textContent = "Confira os horários: o término deve ser depois do início.";
      }
      return false;
    }

    endInput.setCustomValidity("");
    return true;
  };

  startInput.addEventListener("change", () => {
    endInput.min = startInput.value;

    if (endInput.value) {
      validateTimeRange();
    }
  });

  endInput.addEventListener("input", validateTimeRange);

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!bookingForm.reportValidity()) {
      validateTimeRange();
      if (bookingStatus) {
        bookingStatus.textContent = "Confira os horários: o término deve ser depois do início.";
      }
      return;
    }

    const data = new FormData(bookingForm);
    const message = [
      "Olá! Gostaria de contratar a Banda Combat.",
      "",
      `Nome: ${data.get("nome")}`,
      `Contato: ${data.get("contato")}`,
      `E-mail: ${data.get("email")}`,
      `Data do evento: ${data.get("data")}`,
      `Horário: ${data.get("inicio")} às ${data.get("fim")}`,
      `Endereço: ${data.get("endereco")}`,
      `Descrição: ${data.get("descricao")}`
    ].join("\n");

    const status = document.querySelector("#booking-status");
    status.textContent = "Proposta pronta! Abrindo o WhatsApp para enviar.";
    window.open(`https://wa.me/5548996623127?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  });
}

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
