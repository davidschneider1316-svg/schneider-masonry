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
    });

    var drawerLinks = mobileDrawer.querySelectorAll("a");
    drawerLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        mobileDrawer.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Service CTA pre-fills the Estimate Service dropdown
  var serviceSelect = document.getElementById("estimate-service");
  var serviceButtons = document.querySelectorAll("[data-select-service]");

  serviceButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var chosen = btn.getAttribute("data-select-service");
      if (serviceSelect && chosen) {
        serviceSelect.value = chosen;
      }
    });
  });

  // 3. Free-Estimate Request Form Validation & Confirmation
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
    var detailsInput = document.getElementById("estimate-details");

    var nameVal = nameInput.value.trim();
    var phoneVal = phoneInput.value.trim();
    var cityVal = cityInput.value.trim();
    var serviceVal = serviceInput.value.trim();
    var detailsVal = detailsInput.value.trim();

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

    if (detailsVal.length < 10) {
      setFieldError("estimate-details", "Please briefly describe the repair or project.");
      isValid = false;
    } else {
      setFieldError("estimate-details", "");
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
          ["Service", serviceVal],
          ["Project Notes", detailsVal]
        ];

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
      ["estimate-name", "estimate-phone", "estimate-city", "estimate-service", "estimate-details"].forEach(function (id) {
        setFieldError(id, "");
      });
    });
  }
})();
