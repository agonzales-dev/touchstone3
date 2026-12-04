const STORAGE_KEYS = {
  focus: "riverbend_selected_focus",
  classStyle: "riverbend_selected_class_style",
  spotDraft: "riverbend_spot_request_draft"
};

const CLASS_CATALOG = [
  {
    id: "gentle",
    title: "Gentle & Mobility Classes",
    pace: "Slow, unhurried pace with clear verbal cues",
    props: "Yoga mat, cork blocks, strap, and optional sturdy armless chair",
    audiences: ["beginners", "older-adults"],
    summary:
      "Focused on joint comfort, balance, posture, and steady breathing with zero pressure to force deep stretches."
  },
  {
    id: "vinyasa",
    title: "Mindful Vinyasa Classes",
    pace: "Steady, linked breath-and-movement flow",
    props: "Yoga mat, blocks, and optional knee pad or strap",
    audiences: ["busy-professionals"],
    summary:
      "Designed to release post-work tension and build calm focus and sustainable strength at your own pace."
  },
  {
    id: "restorative",
    title: "Restorative Yoga Classes",
    pace: "Very slow, deeply supported floor holds",
    props: "Bolsters, blankets, blocks, and eye pillow or strap",
    audiences: ["beginners", "busy-professionals", "older-adults"],
    summary:
      "Longer supported postures that help quiet the nervous system and ease fatigue after busy days."
  }
];

const FOCUS_GUIDES = {
  all: {
    label: "All Classes",
    tip: "Every class at Riverbend welcomes prop modifications and rest breaks whenever needed."
  },
  "beginners": {
    label: "Beginners & Ease",
    tip: "New to yoga? Start with step-by-step guidance where flexibility is never required."
  },
  "busy-professionals": {
    label: "Busy Professionals",
    tip: "Ideal for unwinding after screen-heavy workdays with steady breath and neck/shoulder relief."
  },
  "older-adults": {
    label: "Older Adults & Joint Care",
    tip: "Emphasizes balance, joint-friendly movement, and chair or prop support for comfort."
  }
};

function getSavedPreferences() {
  try {
    return {
      focus: localStorage.getItem(STORAGE_KEYS.focus) || "all",
      classStyle: localStorage.getItem(STORAGE_KEYS.classStyle) || "gentle",
      spotDraft: JSON.parse(localStorage.getItem(STORAGE_KEYS.spotDraft) || "null")
    };
  } catch (err) {
    return {
      focus: "all",
      classStyle: "gentle",
      spotDraft: null
    };
  }
}

function savePreferences(partialData) {
  try {
    if (typeof partialData.focus === "string") {
      localStorage.setItem(STORAGE_KEYS.focus, partialData.focus);
    }
    if (typeof partialData.classStyle === "string") {
      localStorage.setItem(STORAGE_KEYS.classStyle, partialData.classStyle);
    }
    if (partialData.spotDraft && typeof partialData.spotDraft === "object") {
      localStorage.setItem(STORAGE_KEYS.spotDraft, JSON.stringify(partialData.spotDraft));
    }
  } catch (err) {
    console.error(err)
  }
}

function renderClassMatcher(selectedFocus, selectedClassId) {
  const resultContainer = document.getElementById("matcher-result");
  const focusButtons = document.querySelectorAll("[data-focus-filter]");
  const classButtons = document.querySelectorAll("[data-class-select]");

  if (!resultContainer) {
    return;
  }

  focusButtons.forEach((btn) => {
    const isActive = btn.dataset.focusFilter === selectedFocus;
    btn.setAttribute("aria-pressed", String(isActive));
    btn.classList.toggle("is-active", isActive);
  });

  const matchingClasses =
    selectedFocus === "all"
      ? CLASS_CATALOG
      : CLASS_CATALOG.filter((item) => item.audiences.includes(selectedFocus));

  const activeClass =
    CLASS_CATALOG.find((item) => item.id === selectedClassId) ||
    matchingClasses[0] ||
    CLASS_CATALOG[0];

  classButtons.forEach((btn) => {
    const isSelected = btn.dataset.classSelect === activeClass.id;
    const matchesFocus =
      selectedFocus === "all" || matchingClasses.some((c) => c.id === btn.dataset.classSelect);
    btn.setAttribute("aria-pressed", String(isSelected));
    btn.classList.toggle("is-active", isSelected);
    btn.classList.toggle("is-dimmed", !matchesFocus);
  });

  const guide = FOCUS_GUIDES[selectedFocus] || FOCUS_GUIDES.all;
  const recommendedTitles = matchingClasses.map((c) => c.title).join(", ");

  resultContainer.innerHTML = `
    <h3>${activeClass.title}</h3>
    <p><strong>Selected Focus:</strong> ${guide.label} — ${guide.tip}</p>
    <p><strong>Recommended for this focus:</strong> ${recommendedTitles}</p>
    <p><strong>Pace &amp; Feel:</strong> ${activeClass.pace}</p>
    <p><strong>Helpful Props:</strong> ${activeClass.props}</p>
    <p>${activeClass.summary}</p>
    <p class="matcher-cta"><a href="events.html">Request a Spot for This Class &rarr;</a></p>
  `;
}

function initClassMatcher() {
  const matcherSection = document.getElementById("class-matcher-widget");
  if (!matcherSection) {
    return;
  }

  const prefs = getSavedPreferences();
  let currentFocus = prefs.focus;
  let currentClass = prefs.classStyle;

  renderClassMatcher(currentFocus, currentClass);

  matcherSection.addEventListener("click", (event) => {
    const focusBtn = event.target.closest("[data-focus-filter]");
    if (focusBtn) {
      currentFocus = focusBtn.dataset.focusFilter;
      const matching =
        currentFocus === "all"
          ? CLASS_CATALOG
          : CLASS_CATALOG.filter((item) => item.audiences.includes(currentFocus));
      if (!matching.some((item) => item.id === currentClass) && matching.length > 0) {
        currentClass = matching[0].id;
      }
      savePreferences({ focus: currentFocus, classStyle: currentClass });
      renderClassMatcher(currentFocus, currentClass);
      return;
    }

    const classBtn = event.target.closest("[data-class-select]");
    if (classBtn) {
      currentClass = classBtn.dataset.classSelect;
      savePreferences({ classStyle: currentClass });
      renderClassMatcher(currentFocus, currentClass);
    }
  });
}

function setFieldError(fieldId, errorId, message) {
  const input = document.getElementById(fieldId);
  const errorEl = document.getElementById(errorId);
  if (input) {
    input.setAttribute("aria-invalid", message ? "true" : "false");
    input.classList.toggle("input-error", Boolean(message));
  }
  if (errorEl) {
    errorEl.textContent = message || "";
  }
}

function validateSpotForm(form) {
  const nameInput = document.getElementById("student-name");
  const emailInput = document.getElementById("student-email");
  const contactSelect = document.getElementById("preferred-contact");
  const interestSelect = document.getElementById("interest-selection");
  const experienceSelect = document.getElementById("experience-level");
  const messageInput = document.getElementById("student-message");

  let isValid = true;
  let firstInvalidField = null;

  const nameVal = nameInput ? nameInput.value.trim() : "";
  if (!nameVal) {
    setFieldError("student-name", "name-error", "Please enter your name so our studio team knows who to greet.");
    isValid = false;
    firstInvalidField = firstInvalidField || nameInput;
  } else if (nameVal.length < 2) {
    setFieldError("student-name", "name-error", "Please enter at least 2 characters for your name.");
    isValid = false;
    firstInvalidField = firstInvalidField || nameInput;
  } else {
    setFieldError("student-name", "name-error", "");
  }

  const emailVal = emailInput ? emailInput.value.trim() : "";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailVal) {
    setFieldError("student-email", "email-error", "Please enter an email address so we can follow up.");
    isValid = false;
    firstInvalidField = firstInvalidField || emailInput;
  } else if (!emailPattern.test(emailVal)) {
    setFieldError("student-email", "email-error", "Please enter a valid email address (for example, name@example.com).");
    isValid = false;
    firstInvalidField = firstInvalidField || emailInput;
  } else {
    setFieldError("student-email", "email-error", "");
  }

  const contactVal = contactSelect ? contactSelect.value : "";
  if (!contactVal) {
    setFieldError("preferred-contact", "contact-error", "Please choose how you prefer to be contacted.");
    isValid = false;
    firstInvalidField = firstInvalidField || contactSelect;
  } else {
    setFieldError("preferred-contact", "contact-error", "");
  }

  const interestVal = interestSelect ? interestSelect.value : "";
  if (!interestVal) {
    setFieldError("interest-selection", "interest-error", "Please select a class, private session, or workshop.");
    isValid = false;
    firstInvalidField = firstInvalidField || interestSelect;
  } else {
    setFieldError("interest-selection", "interest-error", "");
  }

  const experienceVal = experienceSelect ? experienceSelect.value : "";
  if (!experienceVal) {
    setFieldError("experience-level", "experience-error", "Please select your experience level so we can support you well.");
    isValid = false;
    firstInvalidField = firstInvalidField || experienceSelect;
  } else {
    setFieldError("experience-level", "experience-error", "");
  }

  const messageVal = messageInput ? messageInput.value.trim() : "";
  if (messageVal.length > 1000) {
    setFieldError("student-message", "message-error", "Please keep your message to 1,000 characters or fewer.");
    isValid = false;
    firstInvalidField = firstInvalidField || messageInput;
  } else {
    setFieldError("student-message", "message-error", "");
  }

  if (!isValid && firstInvalidField && typeof firstInvalidField.focus === "function") {
    firstInvalidField.focus();
  }

  return isValid && Boolean(form);
}

function restoreSpotFormStorage() {
  const prefs = getSavedPreferences();
  const draft = prefs.spotDraft;

  const nameInput = document.getElementById("student-name");
  const emailInput = document.getElementById("student-email");
  const contactSelect = document.getElementById("preferred-contact");
  const interestSelect = document.getElementById("interest-selection");
  const experienceSelect = document.getElementById("experience-level");
  const restoredBanner = document.getElementById("restored-prefs-note");

  if (draft) {
    if (nameInput && draft.studentName) nameInput.value = draft.studentName;
    if (emailInput && draft.studentEmail) emailInput.value = draft.studentEmail;
    if (contactSelect && draft.preferredContact) contactSelect.value = draft.preferredContact;
    if (experienceSelect && draft.experienceLevel) experienceSelect.value = draft.experienceLevel;
    if (interestSelect && draft.interestSelection) interestSelect.value = draft.interestSelection;
  }

  if (interestSelect && (!draft || !draft.interestSelection)) {
    const classToInterestMap = {
      gentle: "gentle-morning-flow",
      vinyasa: "mindful-vinyasa",
      restorative: "restorative-yoga"
    };
    if (classToInterestMap[prefs.classStyle]) {
      interestSelect.value = classToInterestMap[prefs.classStyle];
    }
  }

  if (restoredBanner && (draft?.studentName || prefs.classStyle)) {
    const focusLabel = (FOCUS_GUIDES[prefs.focus] || FOCUS_GUIDES.all).label;
    const savedNameText = draft?.studentName ? ` Restored details for ${draft.studentName}.` : "";
    restoredBanner.textContent = `Saved preference loaded: ${focusLabel} focus.${savedNameText}`;
  }
}

function initSpotRequestForm() {
  const form = document.querySelector(".spot-form");
  if (!form) {
    return;
  }

  form.setAttribute("novalidate", "");
  restoreSpotFormStorage();

  const statusBox = document.getElementById("form-status-message");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const valid = validateSpotForm(form);
    if (!valid) {
      if (statusBox) {
        statusBox.textContent = "Please review the highlighted fields above before submitting your request.";
        statusBox.className = "form-status is-error";
      }
      return;
    }

    const draftData = {
      studentName: document.getElementById("student-name").value.trim(),
      studentEmail: document.getElementById("student-email").value.trim(),
      preferredContact: document.getElementById("preferred-contact").value,
      interestSelection: document.getElementById("interest-selection").value,
      experienceLevel: document.getElementById("experience-level").value
    };

    savePreferences({ spotDraft: draftData });

    if (statusBox) {
      statusBox.textContent = `Thank you, ${draftData.studentName}. Your spot request has been recorded locally and your contact preferences are saved for your next visit.`;
      statusBox.className = "form-status is-success";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initClassMatcher();
  initSpotRequestForm();
});
