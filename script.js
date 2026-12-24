const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const year = document.querySelector("#year");
const projectDetailsToggle = document.querySelector(".project-details-toggle");
const projectDetails = document.querySelector("#driver-project-details");
const copyEmailButton = document.querySelector("#copy-email-button");
const copyEmailStatus = document.querySelector("#copy-email-status");
const emailAddress = "mathanrahul0@gmail.com";

year.textContent = new Date().getFullYear();

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.classList.toggle("active", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    navToggle.classList.remove("active");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
  });
});

projectDetailsToggle.addEventListener("click", () => {
  const isExpanded = projectDetailsToggle.getAttribute("aria-expanded") === "true";
  projectDetailsToggle.setAttribute("aria-expanded", String(!isExpanded));
  projectDetails.hidden = isExpanded;
  projectDetailsToggle.textContent = isExpanded ? "Project Details" : "Hide Details";
});

function copyWithFallback(text) {
  const temporaryInput = document.createElement("textarea");
  temporaryInput.value = text;
  temporaryInput.setAttribute("readonly", "");
  temporaryInput.style.position = "fixed";
  temporaryInput.style.opacity = "0";
  document.body.append(temporaryInput);
  temporaryInput.select();
  const copied = document.execCommand("copy");
  temporaryInput.remove();
  return copied;
}

copyEmailButton.addEventListener("click", async () => {
  try {
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(emailAddress);
        copied = true;
      } catch (error) {
        copied = copyWithFallback(emailAddress);
      }
    } else {
      copied = copyWithFallback(emailAddress);
    }

    if (!copied) throw new Error("Clipboard access is unavailable.");

    copyEmailButton.textContent = "Copied!";
    copyEmailStatus.textContent = "Email address copied to clipboard.";
    window.setTimeout(() => {
      copyEmailButton.textContent = "Copy Email";
    }, 1800);
  } catch (error) {
    copyEmailStatus.textContent = "Unable to copy automatically. Please copy mathanrahul0@gmail.com manually.";
  }
});
