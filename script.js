"use strict";

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-navigation");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }
  });
}

const filterForm = document.querySelector("#game-filters");

if (filterForm) {
  const typeFilter = filterForm.querySelector("#game-type");
  const playersFilter = filterForm.querySelector("#game-players");
  const cards = Array.from(document.querySelectorAll("[data-game-card]"));
  const count = document.querySelector("#game-count");

  const updateGames = () => {
    let visibleCount = 0;

    cards.forEach((card) => {
      const matchesType =
        typeFilter.value === "all" || card.dataset.type === typeFilter.value;
      const playerCount = Number(card.dataset.players);
      const matchesPlayers =
        playersFilter.value === "all" ||
        (playersFilter.value === "two" && playerCount === 2) ||
        (playersFilter.value === "three-five" &&
          playerCount >= 3 &&
          playerCount <= 5) ||
        (playersFilter.value === "six-plus" && playerCount >= 6);
      const isVisible = matchesType && matchesPlayers;

      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (count) {
      count.textContent = `${visibleCount} jeu${visibleCount > 1 ? "x" : ""} sélectionné${visibleCount > 1 ? "s" : ""}`;
    }
  };

  filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updateGames();
  });

  typeFilter.addEventListener("change", updateGames);
  playersFilter.addEventListener("change", updateGames);
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
  const subjectFromUrl = new URLSearchParams(window.location.search).get("objet");
  const subjectSelect = contactForm.querySelector("#subject");

  if (
    subjectFromUrl &&
    subjectSelect &&
    Array.from(subjectSelect.options).some((option) => option.value === subjectFromUrl)
  ) {
    subjectSelect.value = subjectFromUrl;
  }

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const formData = new FormData(contactForm);
    const subject = String(formData.get("subject") || "Autre");
    const body = [
      `Nom : ${formData.get("name")}`,
      `Courriel : ${formData.get("email")}`,
      `Téléphone : ${formData.get("phone") || "Non renseigné"}`,
      `Objet : ${subject}`,
      "",
      "Message :",
      String(formData.get("message") || ""),
      "",
      `Consentement : ${formData.has("consent") ? "oui" : "non"}`,
    ].join("\n");
    const mailto = `mailto:bonjour@lederouge.fr?subject=${encodeURIComponent(
      `Le Dé Rouge — ${subject}`,
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
  });
}

const carousel = document.querySelector("[data-carousel]");

if (carousel) {
  const track = carousel.querySelector("[data-carousel-track]");
  const previousButton = carousel.querySelector("[data-carousel-previous]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  const controls = carousel.querySelector("[data-carousel-controls]");
  const dots = carousel.querySelector("[data-carousel-dots]");
  const status = carousel.querySelector("[data-carousel-status]");
  const slides = track
    ? Array.from(track.querySelectorAll(".carousel-slide"))
    : [];

  if (
    track &&
    previousButton &&
    nextButton &&
    controls &&
    dots &&
    status &&
    slides.length > 1
  ) {
    const getCurrentIndex = () => {
      const trackLeft = track.getBoundingClientRect().left;
      return slides.reduce((closestIndex, slide, index) => {
        const distance = Math.abs(slide.getBoundingClientRect().left - trackLeft);
        const closestDistance = Math.abs(
          slides[closestIndex].getBoundingClientRect().left - trackLeft,
        );
        return distance < closestDistance ? index : closestIndex;
      }, 0);
    };

    const updateControls = () => {
      const index = getCurrentIndex();
      const heading = slides[index].querySelector("h3, h2");
      previousButton.disabled = index === 0;
      nextButton.disabled = index === slides.length - 1;
      dots.querySelectorAll("button").forEach((dot, dotIndex) => {
        if (dotIndex === index) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
      status.textContent = `Diapositive ${index + 1} sur ${slides.length} : ${
        heading ? heading.textContent.trim() : ""
      }`;
    };

    const goToSlide = (targetIndex) => {
      const currentIndex = getCurrentIndex();
      targetIndex = Math.max(0, Math.min(slides.length - 1, targetIndex));
      const distance =
        slides[targetIndex].getBoundingClientRect().left -
        slides[currentIndex].getBoundingClientRect().left;
      track.scrollBy({ left: distance, behavior: "auto" });
    };

    const move = (direction) => {
      const currentIndex = getCurrentIndex();
      goToSlide(currentIndex + direction);
    };

    slides.forEach((slide, index) => {
      const heading = slide.querySelector("h3, h2");
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute(
        "aria-label",
        `Afficher le jeu ${index + 1} : ${heading ? heading.textContent.trim() : ""}`,
      );
      dot.setAttribute("aria-controls", track.id);
      dot.addEventListener("click", () => goToSlide(index));
      dots.append(dot);
    });

    let scrollTimeout;
    track.addEventListener(
      "scroll",
      () => {
        window.clearTimeout(scrollTimeout);
        scrollTimeout = window.setTimeout(updateControls, 150);
      },
      { passive: true },
    );

    track.addEventListener("keydown", (event) => {
      if (event.target !== track) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    });

    previousButton.addEventListener("click", () => move(-1));
    nextButton.addEventListener("click", () => move(1));
    controls.hidden = false;
    updateControls();
  }
}
