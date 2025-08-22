document.addEventListener("DOMContentLoaded", function () {
  // mobile Navigation Toggle
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("nav-menu");

  hamburger.addEventListener("click", function () {
    hamburger.classList.toggle("active");
    navMenu.classList.toggle("active");
  });

  // close mobile menu when clicking on nav links
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", function () {
      hamburger.classList.remove("active");
      navMenu.classList.remove("active");
    });
  });

  // smooth Scrolling for Navigation Links
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href");
      const targetSection = document.querySelector(targetId);

      if (targetSection) {
        const offsetTop = targetSection.offsetTop - 70;
        window.scrollTo({
          top: offsetTop,
          behavior: "smooth",
        });
      }
    });
  });

  // navbar Background Change on Scroll
  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", function () {
    if (window.scrollY > 100) {
      navbar.style.background = "rgba(226, 237, 254, 0.98)";
      navbar.style.boxShadow = "0 2px 20px rgba(0, 0, 0, 0.2)";
    } else {
      navbar.style.background = "rgba(255, 255, 255, 0.95)";
      navbar.style.boxShadow = "0 2px 20px rgba(0, 0, 0, 0.1)";
    }
  });

  // intersection Observer for Animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("animate");

        // animate skill bars
        if (entry.target.classList.contains("skill-item")) {
          const progressBar = entry.target.querySelector(".skill-progress");
          const targetWidth = progressBar.getAttribute("data-width");
          setTimeout(() => {
            progressBar.style.width = targetWidth;
          }, 300);
        }

        // animate counters for stat-card (supports data-target or fallback to current text)
        if (entry.target.classList.contains("stat-card")) {
          console.log("stat-card entered view:", entry.target);
          const counter = entry.target.querySelector(".stat-number");
          if (counter) {
            // avoid re-animating
            if (counter.dataset.animated === "true") return;
            const dataTarget = counter.getAttribute("data-target");
            let target = dataTarget
              ? parseInt(dataTarget, 10)
              : parseInt((counter.textContent || "").replace(/\D/g, ""), 10);
            if (isNaN(target)) target = 0;
            // start from zero visually
            counter.textContent = "0";
            animateCounter(counter, target);
            counter.dataset.animated = "true";
          }
        }
      }
    });
  }, observerOptions);

  // observe elements for animation
  const animatedElements = document.querySelectorAll(
    ".skill-item, .stat-card, .project-card"
  );
  animatedElements.forEach((el) => observer.observe(el));

  // helper to animate all stat counters once
  function triggerStatCounters() {
    const statCards = document.querySelectorAll(".stat-card");
    statCards.forEach((card) => {
      const counter = card.querySelector(".stat-number");
      if (counter && counter.dataset.animated !== "true") {
        const dataTarget = counter.getAttribute("data-target");
        let target = dataTarget
          ? parseInt(dataTarget, 10)
          : parseInt((counter.textContent || "").replace(/\D/g, ""), 10);
        if (isNaN(target)) target = 0;
        counter.textContent = "0";
        animateCounter(counter, target);
        counter.dataset.animated = "true";
      }
    });
  }

  // If About section or stat cards are already visible on load, trigger counters immediately
  const aboutSectionEl = document.getElementById("about");
  if (aboutSectionEl) {
    const rect = aboutSectionEl.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom >= 0) {
      triggerStatCounters();
    }
  } else {
    // fallback: trigger after short delay
    setTimeout(triggerStatCounters, 500);
  }

  // Fallback: observe the entire About section and animate stats once when visible
  const aboutSection = document.getElementById("about");
  if (aboutSection) {
    const aboutObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const statCards = aboutSection.querySelectorAll(".stat-card");
            statCards.forEach((card) => {
              const counter = card.querySelector(".stat-number");
              if (counter && counter.dataset.animated !== "true") {
                const dataTarget = counter.getAttribute("data-target");
                let target = dataTarget
                  ? parseInt(dataTarget, 10)
                  : parseInt(
                      (counter.textContent || "").replace(/\D/g, ""),
                      10
                    );
                if (isNaN(target)) target = 0;
                counter.textContent = "0";
                animateCounter(counter, target);
                counter.dataset.animated = "true";
              }
            });
            aboutObserver.disconnect();
          }
        });
      },
      { threshold: 0.2 }
    );
    aboutObserver.observe(aboutSection);
  }

  // counter Animation Function
  function animateCounter(element, target) {
    let current = 0;
    const steps = 50;
    const increment = target / steps;
    const interval = Math.max(20, Math.floor(2000 / steps)); // ~2s total
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        element.textContent = String(target);
        clearInterval(timer);
      } else {
        element.textContent = String(Math.floor(current));
      }
    }, interval);
  }

  // project Card Hover Effects
  const projectCards = document.querySelectorAll(".project-card");
  projectCards.forEach((card) => {
    card.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-10px) scale(1.02)";
    });

    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0) scale(1)";
    });
  });

  // contact Form Handling
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();

      // get form data
      const formData = new FormData(this);
      const name = formData.get("name");
      const email = formData.get("email");
      const subject = formData.get("subject");
      const message = formData.get("message");

      // simple form validation
      if (!name || !email || !subject || !message) {
        showNotification("Please fill in all fields", "error");
        return;
      }

      if (!isValidEmail(email)) {
        showNotification("Please enter a valid email address", "error");
        return;
      }

      // simulate form submission
      const submitBtn = this.querySelector(".btn-primary");
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Sending...";
      submitBtn.disabled = true;

      setTimeout(() => {
        showNotification("Message sent successfully!", "success");
        this.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 2000);
    });
  }

  // email Validation Function
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // notification System
  function showNotification(message, type) {
    // Remove existing notifications
    const existingNotification = document.querySelector(".notification");
    if (existingNotification) {
      existingNotification.remove();
    }

    // create notification element
    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
    // add styles (bottom-left placement)
    notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: ${type === "success" ? "#2ecc71" : "#e74c3c"};
            color: white;
            padding: 12px 18px;
            border-radius: 8px;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
            z-index: 9999;
            transform: translateY(40px);
            opacity: 0;
            transition: all 0.25s ease;
            max-width: 320px;
        `;

    const notificationContent = notification.querySelector(
      ".notification-content"
    );
    notificationContent.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
        `;

    const closeBtn = notification.querySelector(".notification-close");
    closeBtn.style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 20px;
            cursor: pointer;
            padding: 0;
            line-height: 1;
        `;

    document.body.appendChild(notification);

    // animate in
    requestAnimationFrame(() => {
      notification.style.transform = "translateY(0)";
      notification.style.opacity = "1";
    });

    closeBtn.addEventListener("click", () => {
      notification.style.transform = "translateY(40px)";
      notification.style.opacity = "0";
      setTimeout(() => notification.remove(), 250);
    });

    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.transform = "translateY(40px)";
        notification.style.opacity = "0";
        setTimeout(() => notification.remove(), 250);
      }
    }, 4500);
  }

  // Back to Top Button
  const createBackToTopButton = () => {
    const backToTopBtn = document.createElement("button");
    backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTopBtn.className = "back-to-top";
    backToTopBtn.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 50px;
            height: 50px;
            background: #3498db;
            color: white;
            border: none;
            border-radius: 50%;
            cursor: pointer;
            font-size: 20px;
            box-shadow: 0 4px 12px rgba(52, 152, 219, 0.4);
            transition: all 0.3s ease;
            opacity: 0;
            visibility: hidden;
            z-index: 1000;
        `;

    document.body.appendChild(backToTopBtn);

    // show/hide based on scroll position
    window.addEventListener("scroll", () => {
      if (window.scrollY > 300) {
        backToTopBtn.style.opacity = "1";
        backToTopBtn.style.visibility = "visible";
      } else {
        backToTopBtn.style.opacity = "0";
        backToTopBtn.style.visibility = "hidden";
      }
    });

    // click event
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });

    // hover effects
    backToTopBtn.addEventListener("mouseenter", () => {
      backToTopBtn.style.transform = "translateY(-3px)";
      backToTopBtn.style.boxShadow = "0 6px 16px rgba(52, 152, 219, 0.6)";
    });

    backToTopBtn.addEventListener("mouseleave", () => {
      backToTopBtn.style.transform = "translateY(0)";
      backToTopBtn.style.boxShadow = "0 4px 12px rgba(52, 152, 219, 0.4)";
    });
  };

  createBackToTopButton();

  console.log("Portfolio website loaded successfully!");
});
