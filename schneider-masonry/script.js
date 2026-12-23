/* Schneider & Son Masonry Co. — Lightweight Client Script */
(function () {
  "use strict";

  // 1. Mobile Navigation Drawer
  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      var isOpen = mobileDrawer.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });

    var drawerLinks = mobileDrawer.querySelectorAll("a");
    drawerLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        mobileDrawer.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");
      });
    });
  }

  // 2. Service CTA pre-fills the Estimate Service dropdown
  var serviceSelect = document.getElementById("estimate-service");
  var serviceButtons = document.querySelectorAll("[data-select-service]");

  serviceButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var chosen = btn.getAttribute("data-select-service");
      if (serviceSelect) {
        serviceSelect.value = chosen || "";
      }
    });
  });

  // Architectural wall-finish explorer
  var finishCards = document.querySelectorAll(".finish-card");
  var finishFilters = document.querySelectorAll("[data-finish-filter]");
  var finishFilterStatus = document.getElementById("finish-filter-status");

  finishFilters.forEach(function (filter) {
    filter.addEventListener("click", function () {
      var category = filter.getAttribute("data-finish-filter");
      var visibleCount = 0;
      finishFilters.forEach(function (button) {
        button.setAttribute("aria-pressed", button === filter ? "true" : "false");
      });
      finishCards.forEach(function (card) {
        var matches = category === "all" || card.getAttribute("data-finish-category") === category;
        card.hidden = !matches;
        if (matches) {
          visibleCount += 1;
        }
      });
      if (finishFilterStatus) {
        finishFilterStatus.textContent = category === "all"
          ? "Showing all " + visibleCount + " finishes."
          : "Showing " + visibleCount + " finishes in this category.";
      }
    });
  });

  function parseFinishColor(value) {
    var match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(value || "");
    if (!match) {
      return null;
    }
    return [
      parseInt(match[1], 16),
      parseInt(match[2], 16),
      parseInt(match[3], 16)
    ];
  }

  function renderFinishPreview(card, color) {
    var image = card.querySelector(".finish-card-image");
    var canvas = card.querySelector(".finish-card-color-preview");
    var target = parseFinishColor(color);
    if (!image || !canvas || !target) {
      return;
    }
    if (!image.complete || !image.naturalWidth) {
      if (canvas.getAttribute("data-waiting-for-image") !== "true") {
        canvas.setAttribute("data-waiting-for-image", "true");
        image.addEventListener("load", function () {
          canvas.removeAttribute("data-waiting-for-image");
          var selected = card.querySelector('.finish-swatch[aria-pressed="true"]');
          if (selected) {
            renderFinishPreview(card, selected.getAttribute("data-color"));
          }
        }, { once: true });
      }
      return;
    }

    var context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return;
    }
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    context.drawImage(image, 0, 0);

    // Match the selected tone's brightness while retaining the source texture.
    var pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    var data = pixels.data;
    var targetLuminance = (0.2126 * target[0]) + (0.7152 * target[1]) + (0.0722 * target[2]);
    if (targetLuminance > 0) {
      var sourceLuminanceTotal = 0;
      for (var index = 0; index < data.length; index += 4) {
        sourceLuminanceTotal += (0.2126 * data[index]) + (0.7152 * data[index + 1]) + (0.0722 * data[index + 2]);
      }
      var sourceLuminanceAverage = sourceLuminanceTotal / (data.length / 4);
      for (var index = 0; index < data.length; index += 4) {
        var sourceLuminance = (0.2126 * data[index]) + (0.7152 * data[index + 1]) + (0.0722 * data[index + 2]);
        var targetPixelLuminance = Math.max(0, Math.min(255, targetLuminance + ((sourceLuminance - sourceLuminanceAverage) * 0.78)));
        var scale = targetPixelLuminance / targetLuminance;
        data[index] = Math.min(255, target[0] * scale);
        data[index + 1] = Math.min(255, target[1] * scale);
        data[index + 2] = Math.min(255, target[2] * scale);
      }
      context.putImageData(pixels, 0, 0);
    }
  }

  document.querySelectorAll(".finish-swatch").forEach(function (swatch) {
    swatch.addEventListener("click", function () {
      var card = swatch.closest(".finish-card");
      if (!card) {
        return;
      }
      card.querySelectorAll(".finish-swatch").forEach(function (button) {
        button.setAttribute("aria-pressed", button === swatch ? "true" : "false");
      });
      var toneChip = card.querySelector(".finish-tone-chip");
      var toneName = card.querySelector(".finish-tone-name");
      var selectedColor = swatch.getAttribute("data-color");
      renderFinishPreview(card, selectedColor);
      if (toneChip && toneName) {
        toneChip.style.setProperty("--finish-tone", selectedColor);
        toneName.textContent = swatch.getAttribute("data-tone");
      }
    });
  });

  finishCards.forEach(function (card) {
    var selected = card.querySelector('.finish-swatch[aria-pressed="true"]');
    if (selected) {
      renderFinishPreview(card, selected.getAttribute("data-color"));
    }
  });

  document.querySelectorAll("[data-finish-request]").forEach(function (button) {
    button.addEventListener("click", function () {
      var card = button.closest(".finish-card");
      var finishName = card && card.querySelector("h4");
      var selectedTone = card && card.querySelector('.finish-swatch[aria-pressed="true"]');
      var details = document.getElementById("estimate-details");
      if (!finishName || !details) {
        return;
      }
      var prefill = "Finish of interest: " + finishName.textContent.trim();
      if (selectedTone) {
        prefill += " — " + selectedTone.getAttribute("data-tone");
      }
      prefill += ".";

      var existingText = details.value.trim();
      var previousPrefill = details.getAttribute("data-finish-prefill") || "";
      var userNotes = existingText;
      if (previousPrefill && existingText.indexOf(previousPrefill) === 0) {
        userNotes = existingText.slice(previousPrefill.length).trim();
      }
      details.value = prefill + (userNotes ? "\n\n" + userNotes : "");
      details.setAttribute("data-finish-prefill", prefill);
    });
  });

  var finishLightbox = document.getElementById("finish-lightbox");
  var finishLightboxImage = document.getElementById("finish-lightbox-image");
  var finishLightboxTitle = document.getElementById("finish-lightbox-title");
  var finishLightboxCaption = document.getElementById("finish-lightbox-caption");
  var finishLightboxClose = document.querySelector("[data-gallery-close]");
  var finishGalleryTrigger;

  if (finishLightbox && finishLightboxImage && finishLightboxTitle && finishLightboxCaption && finishLightboxClose) {
    document.querySelectorAll("[data-gallery-open]").forEach(function (button) {
      button.addEventListener("click", function () {
        var project = button.closest(".finish-project-card");
        var projectTitle = project && project.querySelector("h4");
        finishGalleryTrigger = button;
        finishLightboxImage.src = button.getAttribute("data-gallery-src");
        finishLightboxImage.alt = button.getAttribute("data-gallery-alt") || "";
        finishLightboxTitle.textContent = projectTitle ? projectTitle.textContent : "Finish concept";
        finishLightboxCaption.textContent = button.getAttribute("data-gallery-caption") || "";
        finishLightbox.showModal();
        finishLightboxClose.focus();
      });
    });

    finishLightboxClose.addEventListener("click", function () {
      finishLightbox.close();
    });
    finishLightbox.addEventListener("click", function (event) {
      if (event.target === finishLightbox) {
        finishLightbox.close();
      }
    });
    finishLightbox.addEventListener("close", function () {
      finishLightboxImage.removeAttribute("src");
      if (finishGalleryTrigger) {
        finishGalleryTrigger.focus();
      }
    });
  }

  // 4. Free-Estimate Request Form Validation & Confirmation
  var form = document.getElementById("estimate-form");
  var confirmation = document.getElementById("form-confirmation");
  var summaryEl = document.getElementById("confirmation-summary");
  var formError = document.getElementById("form-error");
  var resetBtn = document.getElementById("reset-estimate-btn");

  if (!form || !confirmation || !summaryEl || !formError) {
    return;
  }

  function setFieldError(inputId, message) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(inputId + "-error");
    if (!input || !err) {
      return;
    }
    if (message) {
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      err.textContent = message;
    } else {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      err.textContent = "";
    }
  }

  function validateForm() {
    var isValid = true;

    var nameInput = document.getElementById("estimate-name");
    var phoneInput = document.getElementById("estimate-phone");
    var cityInput = document.getElementById("estimate-city");
    var serviceInput = document.getElementById("estimate-service");

    var nameVal = nameInput.value.trim();
    var phoneVal = phoneInput.value.trim();
    var cityVal = cityInput.value.trim();
    var serviceVal = serviceInput.value.trim();

    if (nameVal.length < 2) {
      setFieldError("estimate-name", "Please enter your name.");
      isValid = false;
    } else {
      setFieldError("estimate-name", "");
    }

    var digitsOnly = phoneVal.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      setFieldError("estimate-phone", "Please enter a valid 10-digit phone number.");
      isValid = false;
    } else {
      setFieldError("estimate-phone", "");
    }

    if (cityVal.length < 2) {
      setFieldError("estimate-city", "Please enter your city or town.");
      isValid = false;
    } else {
      setFieldError("estimate-city", "");
    }

    if (!serviceVal) {
      setFieldError("estimate-service", "Please select a masonry service.");
      isValid = false;
    } else {
      setFieldError("estimate-service", "");
    }

    return isValid;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!validateForm()) {
      var firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    var nameVal = document.getElementById("estimate-name").value.trim();
    var phoneVal = document.getElementById("estimate-phone").value.trim();
    var cityVal = document.getElementById("estimate-city").value.trim();
    var serviceVal = document.getElementById("estimate-service").value.trim();
    var detailsVal = document.getElementById("estimate-details").value.trim();
    var submitButton = form.querySelector('button[type="submit"]');
    var submitLabel = submitButton ? submitButton.textContent : "";

    formError.hidden = true;
    formError.textContent = "";
    form.setAttribute("aria-busy", "true");
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending Request...";
    }

    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: {
        Accept: "application/json"
      }
    })
      .then(function (response) {
        return response.json().then(function (data) {
          if (!response.ok || !data.success) {
            throw new Error(data.message || "The estimate request could not be sent.");
          }
          return data;
        });
      })
      .then(function () {
        summaryEl.textContent = "";
        var lines = [
          ["Name", nameVal],
          ["Phone", phoneVal],
          ["City / Town", cityVal],
          ["Service", serviceVal]
        ];
        if (detailsVal) {
          lines.push(["Project Notes", detailsVal]);
        }

        lines.forEach(function (pair) {
          var row = document.createElement("div");
          var strong = document.createElement("strong");
          strong.textContent = pair[0] + ": ";
          row.appendChild(strong);
          row.appendChild(document.createTextNode(pair[1]));
          summaryEl.appendChild(row);
        });

        form.hidden = true;
        confirmation.classList.add("is-visible");
        confirmation.focus();
      })
      .catch(function (error) {
        console.error("Estimate request submission failed:", error);
        formError.textContent = "We couldn't send your request. Your details are still here; please try again or call (317) 694-2716.";
        formError.hidden = false;
        formError.focus();
      })
      .then(function () {
        form.removeAttribute("aria-busy");
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = submitLabel;
        }
      });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      formError.hidden = true;
      formError.textContent = "";
      confirmation.classList.remove("is-visible");
      ["estimate-name", "estimate-phone", "estimate-city", "estimate-service"].forEach(function (id) {
        setFieldError(id, "");
      });
    });
  }
})();
