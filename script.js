const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const themeToggle = document.querySelector("#theme-toggle");
const year = document.querySelector("#year");
const projectDialog = document.querySelector("#project-dialog");
const projectDialogTitle = document.querySelector("#project-dialog-title");
const projectDialogDescription = document.querySelector("#project-dialog-description");
const projectObjectiveSection = document.querySelector("#project-objective-section");
const projectDialogObjective = document.querySelector("#project-dialog-objective");
const projectWorkflowSection = document.querySelector("#project-workflow-section");
const projectDialogWorkflow = document.querySelector("#project-dialog-workflow");
const projectDialogTechnologies = document.querySelector("#project-dialog-technologies");
const projectDialogLinks = document.querySelector("#project-dialog-links");
const copyEmailButton = document.querySelector("#copy-email-button");
const copyEmailStatus = document.querySelector("#copy-email-status");
const backToTopButton = document.querySelector("#back-to-top");
const mobileSearchButton = document.querySelector("#mobile-search-button");
const searchDialog = document.querySelector("#search-dialog");
const searchDialogInput = document.querySelector("#portfolio-search-input");
const searchResults = document.querySelector("#search-results");
const searchStatus = document.querySelector("#search-status");
const certificateGallery = document.querySelector("#certificate-gallery");
const certificateViewer = document.querySelector("#certificate-viewer");
const certificateViewerTitle = document.querySelector("#certificate-viewer-title");
const certificateViewerImage = document.querySelector("#certificate-viewer-image");
const terminalForm = document.querySelector("#terminal-form");
const terminalInput = document.querySelector("#terminal-input");
const terminalOutput = document.querySelector("#terminal-output");
const emailAddress = "mathanrahul0@gmail.com";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastProjectTrigger = null;
let lastCertificateTrigger = null;
let scrollUpdateScheduled = false;

const projects = {
  driver: {
    title: "AI-Based Driver Drowsiness Detection System",
    description: "An AI-based system designed to detect driver drowsiness by monitoring signs of sleepiness and alerting the driver to help improve road safety.",
    objective: "Detect signs of driver sleepiness and alert the driver to help improve road safety.",
    workflow: [
      "Monitor the driver for signs of sleepiness.",
      "Detect possible drowsiness.",
      "Alert the driver."
    ],
    technologies: [],
    links: []
  },
  expense: {
    title: "Personal Expense Tracker",
    description: "A simple income and expense tracker with dated transactions, automatic balance calculations, and saved history.",
    objective: "",
    workflow: [],
    technologies: ["HTML", "CSS", "JavaScript"],
    links: [
      { label: "Open Personal Expense Tracker", href: "expense-tracker/index.html" }
    ]
  },
  weather: {
    title: "Live Weather App",
    description: "Search cities or use your current location to view current weather and a five-day forecast using Open-Meteo.",
    objective: "",
    workflow: [],
    technologies: ["HTML", "CSS", "JavaScript", "Open-Meteo API"],
    links: [
      { label: "Open Live Weather App", href: "./weather-app/index.html" },
      { label: "View source on GitHub", href: "https://github.com/mathanrahul/portfolio/tree/main/weather-app" }
    ]
  },
  resume: {
    title: "Online Resume Builder",
    description: "Create a resume with editable sections, a live preview, three templates, browser-local saving, and print-to-PDF.",
    objective: "",
    workflow: [],
    technologies: ["HTML", "CSS", "JavaScript", "localStorage"],
    links: [
      { label: "Open Online Resume Builder", href: "./resume-builder/index.html" },
      { label: "View source on GitHub", href: "https://github.com/mathanrahul/portfolio/tree/main/resume-builder" }
    ]
  },
  invoice: {
    title: "Invoice & Bill Generator",
    description: "Create, print, and manage INR invoices with company and customer details, itemized charges, GST, discounts, and searchable local history.",
    objective: "",
    workflow: [],
    technologies: ["HTML", "CSS", "JavaScript", "localStorage"],
    links: [
      { label: "Open Invoice & Bill Generator", href: "./invoice-generator/index.html" },
      { label: "View source on GitHub", href: "https://github.com/mathanrahul/portfolio/tree/main/invoice-generator" }
    ]
  }
};

document.documentElement.classList.add("js");
year.textContent = new Date().getFullYear();

document.querySelector("#stat-project-count").textContent = String(document.querySelectorAll("[data-project-card]").length);
document.querySelector("#stat-skill-count").textContent = String(document.querySelectorAll(".skill-card").length);
const cgpaDetails = [...document.querySelectorAll("#education .education-details")]
  .find((detail) => /cgpa:/i.test(detail.textContent));
const cgpaMatch = cgpaDetails?.textContent.match(/CGPA:\s*([0-9]+(?:\.[0-9]+)?)/i);
document.querySelector("#stat-cgpa").textContent = cgpaMatch ? cgpaMatch[1] : "—";

const learningStatuses = {
  completed: "Completed",
  "currently-learning": "Currently Learning",
  "next-learning": "Next Learning"
};
const degreeCard = document.querySelector("#education .education-item:first-child .education-card");
const degreeStatus = degreeCard?.querySelector(".education-status")?.textContent.trim().toLowerCase();
const learningEntries = degreeStatus === "completed" ? [{
  status: "completed",
  title: degreeCard.querySelector("h3").textContent.trim(),
  institution: degreeCard.querySelector(".education-school").textContent.trim(),
  details: degreeCard.querySelector(".education-details").textContent.replace(/\s+/g, " ").trim()
}] : [];
const learningTimeline = document.querySelector("#learning-timeline");
const certificateEntries = [
  {
    category: "Achievement",
    title: "Carrom Singles — Runner-up",
    details: "Academic Year: 2017–2018",
    issuer: "Raja Matric HR Sec School",
    images: [
      {
        src: "assets/certificates/carrom-singles-runner-up-2017-2018.jpg",
        alt: "Original school certificate for Carrom Singles runner-up, academic year 2017–2018"
      }
    ]
  },
  {
    category: "Achievement",
    title: "Carrom Singles — Winner",
    details: "Academic Year: 2015–2016",
    issuer: "Raja Matric HR Sec School",
    images: [
      {
        src: "assets/certificates/carrom-singles-winner-2015-2016.jpg",
        alt: "Original school certificate for Carrom Singles winner, academic year 2015–2016"
      }
    ]
  },
  {
    category: "Achievement",
    title: "Horse and Rider Relay (100m) — First Place",
    details: "Academic Year: 2018–2019",
    issuer: "Raja Matric HR Sec School",
    images: [
      {
        src: "assets/certificates/horse-rider-relay-first-place-2018-2019.jpg",
        alt: "Original certificate for first place in Horse and Rider Relay (100m), academic year 2018–2019"
      }
    ]
  },
  {
    category: "Achievement",
    title: "Blood Donor — Certificate of Appreciation",
    details: "Voluntary Blood Donation",
    issuer: "Tamil Nadu State Aids Control Society & Tamil Nadu State Blood Transfusion Council",
    images: [
      {
        src: "assets/certificates/blood-donor-2024.jpg",
        label: "2024",
        alt: "Original 2024 certificate of appreciation for voluntary blood donation"
      },
      {
        src: "assets/certificates/blood-donor-2023.jpg",
        label: "2023",
        alt: "Original 2023 certificate of appreciation for voluntary blood donation"
      }
    ]
  },
  {
    category: "Achievement",
    title: "District Level Carrom Tournament — 6th Place",
    details: "Academic Year: 2015–2016",
    issuer: "Ramanathapuram District Carrom Association",
    images: [
      {
        src: "assets/certificates/district-carrom-sixth-place-2015-2016.jpg",
        alt: "Original District Level Carrom Tournament certificate, 2015–2016"
      }
    ]
  },
  {
    category: "Skill Certificate",
    title: "Introduction to MATLAB",
    details: "Value Added Course · Academic Year: 2023–2024",
    issuer: "Einstein College of Engineering",
    images: [
      {
        src: "assets/certificates/intro-to-matlab.jpg",
        alt: "Original Einstein College of Engineering Value Added Course certificate for Introduction to MATLAB, 2023–2024"
      }
    ]
  },
  {
    category: "Skill Certificate",
    title: "Advanced Python Programming",
    details: "Value Added Course · Academic Year: 2022–2023",
    issuer: "Einstein College of Engineering",
    images: [
      {
        src: "assets/certificates/advanced-python-programming.jpg",
        alt: "Original Einstein College of Engineering Value Added Course certificate for Advanced Python Programming, 2022–2023"
      }
    ]
  },
  {
    category: "Skill Certificate",
    title: "Microsoft Office",
    details: "Value Added Course · Academic Year: 2022–2023",
    issuer: "Einstein College of Engineering",
    images: [
      {
        src: "assets/certificates/microsoft-office.jpg",
        alt: "Original Einstein College of Engineering Value Added Course certificate for Microsoft Office, 2022–2023"
      }
    ]
  },
  {
    category: "Training Certificate",
    title: "English Speaking Training Program",
    details: "Course Completion · 2024",
    issuer: "Dreamdaa Private Limited",
    images: [
      {
        src: "assets/certificates/english-speaking-training.jpg",
        alt: "Original Dreamdaa Private Limited English Speaking Training Program completion certificate, 2024"
      }
    ]
  },
  {
    category: "School Achievement",
    title: "Carrom Doubles — Winner",
    details: "Academic Year: 2017–2018",
    issuer: "Raja Matric HR Sec School",
    images: [
      {
        src: "assets/certificates/carrom-doubles-winner-2017-2018.jpg",
        alt: "Original school certificate for Carrom Doubles winner, academic year 2017–2018"
      }
    ]
  },
  {
    category: "School Achievement",
    title: "Kabbadi — Winner",
    details: "Academic Year: 2019–2020",
    issuer: "Raja Matric HR Sec School",
    images: [
      {
        src: "assets/certificates/kabaddi-winner-2019-2020.jpg",
        alt: "Original Raja Matric HR Sec School certificate for Kabbadi competition winner, academic year 2019–2020"
      }
    ]
  }
];

learningEntries.forEach((entry) => {
  const statusLabel = learningStatuses[entry.status];
  if (!statusLabel) return;

  const item = document.createElement("li");
  item.className = `learning-entry ${entry.status}`;
  item.dataset.reveal = "";

  const header = document.createElement("div");
  header.className = "learning-entry-header";

  const title = document.createElement("h3");
  title.textContent = entry.title;

  const status = document.createElement("span");
  status.className = `learning-status ${entry.status}`;
  status.textContent = statusLabel;
  header.append(title, status);

  const institution = document.createElement("p");
  institution.textContent = entry.institution;

  const details = document.createElement("p");
  details.className = "learning-entry-details";
  details.textContent = entry.details;

  item.append(header, institution, details);
  learningTimeline.append(item);
});

function renderCertificateGallery(certificates) {
  const section = document.querySelector("#achievements");
  const gallery = document.querySelector("#certificate-gallery");
  const template = document.querySelector("#certificate-card-template");
  gallery.replaceChildren();

  certificates.forEach((certificate) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.dataset.reveal = "";
    const image = card.querySelector(".certificate-image");
    const certificateImages = certificate.images || [];
    const previewImage = certificateImages[0];
    if (previewImage) {
      image.src = previewImage.src;
      image.alt = previewImage.alt;
    } else {
      card.querySelector(".certificate-preview").hidden = true;
    }
    card.querySelector("[data-certificate-category]").textContent = certificate.category;
    card.querySelector("[data-certificate-title]").textContent = certificate.title;
    card.querySelector("[data-certificate-issuer]").textContent = certificate.issuer;
    card.querySelector("[data-certificate-details]").textContent = certificate.details;
    const actions = card.querySelector("[data-certificate-actions]");
    certificateImages.forEach((certificateImage) => {
      const button = document.createElement("button");
      button.className = "button button-secondary certificate-view-button";
      button.type = "button";
      button.textContent = certificateImage.label
        ? `View Certificate (${certificateImage.label})`
        : "View Certificate";
      button.dataset.certificateSrc = certificateImage.src;
      button.dataset.certificateAlt = certificateImage.alt;
      button.dataset.certificateTitle = certificateImage.label
        ? `${certificate.title} (${certificateImage.label})`
        : certificate.title;
      actions.append(button);
    });
    gallery.append(card);
  });

  section.hidden = certificates.length === 0;
}

function renderWorkExperience(entries) {
  const section = document.querySelector("#experience");
  const list = document.querySelector("#experience-list");
  const template = document.querySelector("#experience-card-template");
  list.replaceChildren();

  entries.forEach((experience) => {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector("[data-experience-role]").textContent = experience.role;
    card.querySelector("[data-experience-company]").textContent = experience.company;
    card.querySelector("[data-experience-period]").textContent = experience.period;
    card.querySelector("[data-experience-description]").textContent = experience.description;
    list.append(card);
  });

  section.hidden = entries.length === 0;
}

renderCertificateGallery(certificateEntries);
renderWorkExperience([]);

function closeMobileNavigation() {
  navLinks.classList.remove("open");
  navToggle.classList.remove("active");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open navigation menu");
}

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.classList.toggle("active", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMobileNavigation);
});

themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.dataset.theme === "light";
  if (isLight) {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = "light";
  }

  const nextLabel = isLight ? "Switch to light theme" : "Switch to dark theme";
  themeToggle.setAttribute("aria-label", nextLabel);
  themeToggle.setAttribute("title", nextLabel);
});

function openQuickSearch() {
  closeMobileNavigation();
  if (!searchDialog.open) searchDialog.showModal();
  searchDialogInput.focus();
}

mobileSearchButton.addEventListener("click", openQuickSearch);
document.querySelector("#search-dialog-close").addEventListener("click", () => {
  searchDialog.close();
});

const searchableSections = [...document.querySelectorAll("main > section[id]")]
  .filter((section) => !section.hidden);

function renderSearchResults(query) {
  searchResults.replaceChildren();
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    searchStatus.textContent = "Start typing to search portfolio sections.";
    return;
  }

  const matches = searchableSections.filter((section) =>
    section.textContent.toLowerCase().includes(normalizedQuery)
  );

  searchStatus.textContent = matches.length
    ? `${matches.length} section${matches.length === 1 ? "" : "s"} found.`
    : "No matching sections found.";

  matches.forEach((section) => {
    const title = section.querySelector("h1, h2")?.textContent.trim()
      || section.getAttribute("aria-label")
      || section.id;
    const summary = section.textContent.replace(/\s+/g, " ").trim().slice(0, 120);
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${section.id}`;
    link.dataset.searchTarget = section.id;

    const titleLine = document.createElement("span");
    titleLine.className = "search-result-title";
    titleLine.textContent = title;
    const summaryLine = document.createElement("span");
    summaryLine.className = "search-result-summary";
    summaryLine.textContent = summary;
    link.append(titleLine, summaryLine);
    item.append(link);
    searchResults.append(item);
  });
}

searchDialogInput.addEventListener("input", () => {
  renderSearchResults(searchDialogInput.value);
});

searchResults.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-search-target]");
  if (!link) return;
  event.preventDefault();

  const section = document.getElementById(link.dataset.searchTarget);
  searchDialog.close();
  if (!section) return;

  history.pushState(null, "", `#${section.id}`);
  section.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  updateNavigationAndBackToTop();
});

window.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    openQuickSearch();
  }
});

const typingText = document.querySelector("#typing-text");
const fullSubtitle = typingText.dataset.text;

if (reducedMotion) {
  typingText.textContent = fullSubtitle;
} else {
  typingText.textContent = "";
  let typedCharacters = 0;

  function typeNextCharacter() {
    typedCharacters += 1;
    typingText.textContent = fullSubtitle.slice(0, typedCharacters);
    if (typedCharacters < fullSubtitle.length) {
      window.setTimeout(typeNextCharacter, 38);
    }
  }

  typeNextCharacter();
}

function setDialogList(list, values, emptyMessage) {
  list.replaceChildren();
  if (values.length === 0) {
    const item = document.createElement("li");
    item.textContent = emptyMessage;
    list.append(item);
    return;
  }

  values.forEach((value) => {
    const item = document.createElement("li");
    item.textContent = value;
    list.append(item);
  });
}

function openProjectDialog(projectId, trigger) {
  const project = projects[projectId];
  if (!project) return;

  lastProjectTrigger = trigger;
  projectDialogTitle.textContent = project.title;
  projectDialogDescription.textContent = project.description;

  projectObjectiveSection.hidden = !project.objective;
  projectDialogObjective.textContent = project.objective || "";

  projectWorkflowSection.hidden = project.workflow.length === 0;
  projectDialogWorkflow.replaceChildren();
  project.workflow.forEach((step) => {
    const item = document.createElement("li");
    item.textContent = step;
    projectDialogWorkflow.append(item);
  });

  setDialogList(projectDialogTechnologies, project.technologies, "Not specified in the project information.");
  projectDialogLinks.replaceChildren();
  if (project.links.length === 0) {
    const noLinkMessage = document.createElement("p");
    noLinkMessage.textContent = "No project link has been provided.";
    projectDialogLinks.append(noLinkMessage);
  } else {
    project.links.forEach((link) => {
      const anchor = document.createElement("a");
      anchor.className = "button";
      anchor.href = link.href;
      anchor.textContent = link.label;
      projectDialogLinks.append(anchor);
    });
  }

  if (!projectDialog.open) projectDialog.showModal();
}

document.querySelectorAll("[data-project-open]").forEach((button) => {
  button.addEventListener("click", () => {
    openProjectDialog(button.dataset.projectOpen, button);
  });
});

document.querySelectorAll("[data-project-card]").forEach((card) => {
  card.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) return;
    openProjectDialog(card.dataset.projectId, card.querySelector("[data-project-open]"));
  });
});

document.querySelector("#project-dialog-close").addEventListener("click", () => {
  projectDialog.close();
});

projectDialog.addEventListener("click", (event) => {
  if (event.target === projectDialog) projectDialog.close();
});

projectDialog.addEventListener("close", () => {
  if (lastProjectTrigger?.isConnected) lastProjectTrigger.focus();
});

certificateGallery.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-certificate-src]");
  if (!button) return;

  lastCertificateTrigger = button;
  certificateViewerTitle.textContent = button.dataset.certificateTitle;
  certificateViewerImage.src = button.dataset.certificateSrc;
  certificateViewerImage.alt = button.dataset.certificateAlt;
  if (!certificateViewer.open) certificateViewer.showModal();
});

document.querySelector("#certificate-viewer-close").addEventListener("click", () => {
  certificateViewer.close();
});

certificateViewer.addEventListener("click", (event) => {
  if (event.target === certificateViewer) certificateViewer.close();
});

certificateViewer.addEventListener("close", () => {
  if (lastCertificateTrigger?.isConnected) lastCertificateTrigger.focus();
});

function appendTerminalLine(text, className = "terminal-result") {
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text;
  terminalOutput.append(line);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

terminalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const command = terminalInput.value.trim().toLowerCase();
  terminalInput.value = "";
  if (!command) return;

  if (command === "clear") {
    terminalOutput.replaceChildren();
    return;
  }

  appendTerminalLine(`$ ${command}`, "terminal-command");

  if (command === "help") {
    [
      "help — list available commands",
      "about — read the existing About Me summary",
      "skills — list the skills shown on this portfolio",
      "projects — list the featured projects",
      "contact — show the available contact links",
      "clear — clear this terminal"
    ].forEach((line) => appendTerminalLine(line));
    return;
  }

  if (command === "about") {
    appendTerminalLine(document.querySelector(".about-grid > p").textContent.trim());
    return;
  }

  if (command === "skills") {
    document.querySelectorAll(".skill-name").forEach((skill) => {
      appendTerminalLine(`• ${skill.textContent.trim()}`);
    });
    return;
  }

  if (command === "projects") {
    document.querySelectorAll("[data-project-card]").forEach((card) => {
      const title = card.querySelector("h3").textContent.trim();
      appendTerminalLine(`• ${title}`);
    });
    return;
  }

  if (command === "contact") {
    appendTerminalLine(`Email: ${emailAddress}`);
    appendTerminalLine(`GitHub: ${document.querySelector(".social-links a").href}`);
    return;
  }

  appendTerminalLine(`Command not found: ${command}. Type "help" to see available commands.`);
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

const navItems = [...navLinks.querySelectorAll('a[href^="#"]')].map((link) => ({
  link,
  section: document.querySelector(link.getAttribute("href"))
})).filter((item) => item.section);

function updateNavigationAndBackToTop() {
  const scrollPosition = window.scrollY + window.innerHeight * 0.32;
  let activeSection = navItems[0]?.section;

  navItems.forEach(({ section }) => {
    if (section.offsetTop <= scrollPosition) activeSection = section;
  });

  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    activeSection = navItems[navItems.length - 1]?.section || activeSection;
  }

  navItems.forEach(({ link, section }) => {
    if (section === activeSection) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  backToTopButton.hidden = window.scrollY < 420;
}

window.addEventListener("scroll", () => {
  if (scrollUpdateScheduled) return;
  scrollUpdateScheduled = true;
  window.requestAnimationFrame(() => {
    updateNavigationAndBackToTop();
    scrollUpdateScheduled = false;
  });
}, { passive: true });

window.addEventListener("hashchange", updateNavigationAndBackToTop);
updateNavigationAndBackToTop();

backToTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
});

const revealElements = [...document.querySelectorAll("[data-reveal]")];
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -40px 0px", threshold: 0.05 });

  revealElements.forEach((element) => revealObserver.observe(element));
}
