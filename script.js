// Default demo account
const DEFAULT_USER = {
  username: "admin",
  password: "admin123",
};

const LOGIN_REDIRECTS = ["landing.html", "history.html"];

const root = document.documentElement;

function applyTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("theme", theme);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
  });
}

document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
  btn.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
});

applyTheme(root.dataset.theme || "dark");

/* ---------- Login ---------- */

const loginForm = document.getElementById("login-form");

if (loginForm) {
  const errorBox = document.getElementById("form-error");
  const card = document.querySelector(".login-card");
  const userInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const rememberInput = document.getElementById("remember");

  const rememberedUser = localStorage.getItem("rememberedUser");
  if (rememberedUser) {
    userInput.value = rememberedUser;
    rememberInput.checked = true;
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const username = userInput.value.trim();
    const password = passwordInput.value;

    if (username === DEFAULT_USER.username && password === DEFAULT_USER.password) {
      sessionStorage.setItem("authUser", username);

      if (rememberInput.checked) {
        localStorage.setItem("rememberedUser", username);
        localStorage.setItem("authUser", username);
      } else {
        localStorage.removeItem("authUser");
      }

      const requestedPage = new URLSearchParams(window.location.search).get("next");
      const destination = LOGIN_REDIRECTS.includes(requestedPage)
        ? requestedPage
        : "landing.html";

      window.location.href = destination;
      return;
    }

    errorBox.textContent = "Access denied. Try admin / admin123.";
    errorBox.hidden = false;

    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");

    passwordInput.select();
  });

  [userInput, passwordInput].forEach((input) => {
    input.addEventListener("input", () => {
      errorBox.hidden = true;
    });
  });
}

/* ---------- Landing page ---------- */

const logoutBtn = document.getElementById("logout-btn");

if (logoutBtn) {
  const user =
    sessionStorage.getItem("authUser") || localStorage.getItem("authUser");

  if (!user) {
    window.location.replace("index.html");
  } else {
    document.querySelectorAll("[data-username]").forEach((el) => {
      el.textContent = user;
    });

    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("authUser");
      localStorage.removeItem("authUser");
      window.location.replace("index.html");
    });
  }
}

/* ---------- Video carousel ---------- */

const videoCarousel = document.querySelector("[data-video-carousel]");

if (videoCarousel) {
  const player = videoCarousel.querySelector("[data-video-player]");
  const titleEl = videoCarousel.querySelector("[data-video-title]");
  const descEl = videoCarousel.querySelector("[data-video-desc]");
  const linkEl = videoCarousel.querySelector("[data-video-link]");
  const countEl = videoCarousel.querySelector("[data-video-count]");
  const errorEl = videoCarousel.querySelector("[data-video-error]");
  const errorLink = videoCarousel.querySelector("[data-video-error-link]");
  const thumbs = Array.from(videoCarousel.querySelectorAll("[data-video-index]"));
  const prevBtn = videoCarousel.querySelector("[data-video-prev]");
  const nextBtn = videoCarousel.querySelector("[data-video-next]");

  const videos = [
    {
      title: "Symphony of Destruction",
      meta: "Countdown to Extinction · 1992",
      src: "https://archive.org/download/MEGADETH_Symphony_Of_Destruction_1992/MEGADETH_Symphony_Of_Destruction_1992.mp4",
      poster: "media/video-1.jpg",
      page: "https://archive.org/details/MEGADETH_Symphony_Of_Destruction_1992",
    },
    {
      title: "Peace Sells",
      meta: "Peace Sells... but Who's Buying? · 1986",
      src: "https://archive.org/download/MEGADETH_Peace_Sells_1986/MEGADETH_Peace_Sells_1986.mp4",
      poster: "media/video-2.jpg",
      page: "https://archive.org/details/MEGADETH_Peace_Sells_1986",
    },
    {
      title: "Wake Up Dead",
      meta: "Peace Sells... but Who's Buying? · 1986",
      src: "https://archive.org/download/megadeth-wake-up-dead-1986-the-video-pool-uk-january-1988/Megadeth%20-%20Wake%20Up%20Dead%20%281986%29%20%28The%20Video%20Pool%20UK%20January%201988%29.mp4",
      poster: "media/video-3.jpg",
      page: "https://archive.org/details/megadeth-wake-up-dead-1986-the-video-pool-uk-january-1988",
    },
    {
      title: "Sweating Bullets",
      meta: "Live at Austin 360 · 2013",
      src: "https://archive.org/download/youtube--Cu4z06-yCs/-Cu4z06-yCs.mp4",
      poster: "media/video-4.jpg",
      page: "https://archive.org/details/youtube--Cu4z06-yCs",
    },
  ];

  let activeIndex = 0;

  const twoDigits = (value) => String(value).padStart(2, "0");

  function selectVideo(index, { play = false } = {}) {
    activeIndex = (index + videos.length) % videos.length;
    const clip = videos[activeIndex];

    player.pause();
    errorEl.hidden = true;
    errorLink.href = clip.page;
    player.poster = clip.poster;

    if (player.getAttribute("src") !== clip.src) {
      player.src = clip.src;
      player.load();
    }

    player.setAttribute("aria-label", `Megadeth — ${clip.title}`);
    titleEl.textContent = clip.title;
    descEl.textContent = clip.meta;
    linkEl.href = clip.page;
    countEl.textContent = `${twoDigits(activeIndex + 1)} / ${twoDigits(videos.length)}`;

    thumbs.forEach((thumb, thumbIndex) => {
      const isActive = thumbIndex === activeIndex;
      thumb.classList.toggle("is-active", isActive);
      thumb.setAttribute("aria-pressed", String(isActive));
    });

    if (play) {
      const attempt = player.play();
      if (attempt) attempt.catch(() => {});
    }
  }

  player.addEventListener("error", () => {
    errorEl.hidden = false;
  });

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      selectVideo(Number(thumb.dataset.videoIndex), { play: true });
    });
  });

  prevBtn.addEventListener("click", () => selectVideo(activeIndex - 1, { play: true }));
  nextBtn.addEventListener("click", () => selectVideo(activeIndex + 1, { play: true }));

  selectVideo(0);
}

/* ---------- Photo slideshow ---------- */

const slideshow = document.querySelector("[data-slideshow]");

if (slideshow) {
  const track = slideshow.querySelector("[data-slides-track]");
  const slides = Array.from(track.children);
  const dotsWrap = document.querySelector("[data-slides-dots]");
  const counter = slideshow.querySelector("[data-slide-counter]");
  const prevBtn = slideshow.querySelector("[data-slide-prev]");
  const nextBtn = slideshow.querySelector("[data-slide-next]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let index = 0;
  let timer = null;

  const dots = slides.map((_, slideIndex) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "slide-dot";
    dot.setAttribute("aria-label", `Go to slide ${slideIndex + 1}`);
    dot.addEventListener("click", () => {
      goTo(slideIndex);
      restartAutoplay();
    });
    dotsWrap.appendChild(dot);
    return dot;
  });

  function goTo(newIndex) {
    index = (newIndex + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;

    dots.forEach((dot, dotIndex) => {
      const isActive = dotIndex === index;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", String(isActive));
    });

    counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(
      slides.length
    ).padStart(2, "0")}`;
  }

  function stopAutoplay() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startAutoplay() {
    if (reduceMotion) return;
    stopAutoplay();
    timer = setInterval(() => goTo(index + 1), 5000);
  }

  function restartAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  prevBtn.addEventListener("click", () => {
    goTo(index - 1);
    restartAutoplay();
  });

  nextBtn.addEventListener("click", () => {
    goTo(index + 1);
    restartAutoplay();
  });

  slideshow.addEventListener("mouseenter", stopAutoplay);
  slideshow.addEventListener("mouseleave", startAutoplay);

  slideshow.addEventListener("focusin", stopAutoplay);
  slideshow.addEventListener("focusout", (event) => {
    if (!slideshow.contains(event.relatedTarget)) startAutoplay();
  });

  slideshow.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(index + 1);
      restartAutoplay();
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(index - 1);
      restartAutoplay();
    }
  });

  let pointerStartX = null;

  slideshow.addEventListener("pointerdown", (event) => {
    pointerStartX = event.clientX;
  });

  slideshow.addEventListener("pointerup", (event) => {
    if (pointerStartX === null) return;

    const delta = event.clientX - pointerStartX;
    pointerStartX = null;

    if (Math.abs(delta) < 40) return;

    goTo(delta < 0 ? index + 1 : index - 1);
    restartAutoplay();
  });

  slideshow.addEventListener("pointercancel", () => {
    pointerStartX = null;
  });

  goTo(0);
  startAutoplay();
}
