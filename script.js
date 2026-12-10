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

const carouselTrack = document.querySelector(".carousel-track");

if (carouselTrack) {
  const slides = Array.from(carouselTrack.querySelectorAll(".carousel-slide"));
  const nextButton = document.querySelector(".carousel-next");

  const getCurrentIndex = () => {
    const trackLeft = carouselTrack.getBoundingClientRect().left;
    return slides.reduce((closestIndex, slide, index) => {
      const distance = Math.abs(slide.getBoundingClientRect().left - trackLeft);
      const closestDistance = Math.abs(
        slides[closestIndex].getBoundingClientRect().left - trackLeft,
      );
      return distance < closestDistance ? index : closestIndex;
    }, 0);
  };

  carouselTrack.addEventListener("keydown", (event) => {
    if (
      event.target !== carouselTrack ||
      (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
    ) {
      return;
    }

    event.preventDefault();
    const currentIndex = getCurrentIndex();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = Math.max(
      0,
      Math.min(slides.length - 1, currentIndex + direction),
    );
    const distance =
      slides[nextIndex].getBoundingClientRect().left -
      slides[currentIndex].getBoundingClientRect().left;

    carouselTrack.scrollBy({ left: distance, behavior: "smooth" });
  });

  if (nextButton) {
    const updateNextButton = () => {
      nextButton.disabled =
        carouselTrack.scrollLeft + carouselTrack.clientWidth >=
        carouselTrack.scrollWidth - 1;
    };

    nextButton.addEventListener("click", () => {
      const currentIndex = getCurrentIndex();
      const nextSlide = slides[currentIndex + 1];

      if (nextSlide) {
        carouselTrack.scrollBy({
          left:
            nextSlide.getBoundingClientRect().left -
            slides[currentIndex].getBoundingClientRect().left,
          behavior: "smooth",
        });
      }
    });

    carouselTrack.addEventListener("scroll", updateNextButton, {
      passive: true,
    });
    updateNextButton();
  }
}
