// ---------- Clock ----------
const initClock = () => {
  const clock = document.querySelector("[data-clock]");
  if (!clock) return;

  const formatClock = (date) => {
    const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
    const currentDate = date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const time = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    return `${weekday} ${currentDate}   ${time}`;
  };

  const updateClock = () => {
    const now = new Date();
    clock.textContent = formatClock(now);
    clock.setAttribute("datetime", now.toISOString());
  };
  updateClock();

  setInterval(updateClock, 15000);
};

// ---------- Menu ----------

const initMenu = () => {
  const menuButton = document.querySelector("[data-menu-toggle]");
  const menuLabel = document.querySelector("[data-menu-toggle-label]");
  const menu = document.querySelector("[data-menu]");
  const mainDesktop = document.querySelector("[data-desktop]");
  if (!menuButton || !menuLabel || !menu || !mainDesktop) return;

  let isOpen = false;
  const openMenu = () => {
    document.body.classList.add("is-menu-open");
    menuButton.setAttribute("aria-expanded", "true");
    menuLabel.textContent = "(Close)";
    mainDesktop.inert = true;
    isOpen = true;

    const firstLink = menu.querySelector("a");
    firstLink.focus();
  };
  const closeMenu = () => {
    document.body.classList.remove("is-menu-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuLabel.textContent = "(Menu)";
    mainDesktop.inert = false;
    isOpen = false;
  };

  menuButton.addEventListener("click", () => {
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      closeMenu();
      menuButton.focus();
    }
  });

  const menuLinks = menu.querySelectorAll("a");
  menuLinks.forEach((menuLink) => {
    menuLink.addEventListener("click", () => {
      closeMenu();
    });
  });

  document.addEventListener("click", (event) => {
    if (!isOpen) return;
    const onMenu = menu.contains(event.target);
    const onToggle = menuButton.contains(event.target);
    if (!onMenu && !onToggle) {
      closeMenu();
    }
  });
};

// ---------- Windows ----------

const initWindows = () => {
  const openers = document.querySelectorAll("[data-window-open]");
  const closers = document.querySelectorAll("[data-window-close]");

  if (openers.length === 0 || closers.length === 0) return;
  let lastOpener = null;

  const openWindow = (name) => {
    const windowEl = document.querySelector(`[data-window="${name}"]`);
    windowEl.classList.add("is-open");
    const windowHeading = document.getElementById(`${name}-title`);
    windowHeading.focus();
  };

  const closeWindow = (windowElement) => {
    windowElement.classList.remove("is-open");
    if (lastOpener) {
      lastOpener.focus();
    }
    history.replaceState(null, "", location.pathname);
  };

  openers.forEach((opener) => {
    opener.addEventListener("click", (event) => {
      event.preventDefault();
      lastOpener = opener;
      openWindow(opener.dataset.windowOpen);
    });
  });

  closers.forEach((closer) => {
    closer.addEventListener("click", () => {
      const closerWin = closer.closest("[data-window]");
      if (closerWin) {
        closeWindow(closerWin);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (event.defaultPrevented) return;
    const currentWindow = document.querySelector("[data-window].is-open");
    if (currentWindow) {
      closeWindow(currentWindow);
    }
  });
};

initClock();
initMenu();
initWindows();
