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
      if (toneChip && toneName) {
        toneChip.style.setProperty("--finish-tone", swatch.getAttribute("data-color"));
        toneName.textContent = swatch.getAttribute("data-tone");
      }
    });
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

  // 3. Bricklayer puzzle: alternating pattern and balance levels
  var gameBoard = document.getElementById("brick-game-board");
  var gameControls = document.getElementById("brick-game-controls");
  var gameFeedback = document.getElementById("brick-game-feedback");
  var gameTitle = document.getElementById("brick-game-title");
  var gameInstructions = document.getElementById("brick-game-instructions");
  var gameLevelLabel = document.getElementById("brick-game-level");
  var gameReset = document.getElementById("brick-game-reset");
  var gamePromo = document.getElementById("brick-game-promo");
  var gameContinue = document.getElementById("brick-game-continue");

  if (gameBoard && gameControls && gameFeedback && gameTitle && gameInstructions && gameLevelLabel && gameReset && gamePromo && gameContinue && !gameBoard.hasAttribute("data-running-bond-game")) {
    var gameLevels = [
      {
        type: "pattern",
        title: "Complete the course",
        instructions: "Choose the brick that continues the repeating wall pattern.",
        pattern: ["clay", "slate", "clay", "?"],
        answer: "slate",
        choices: ["clay", "slate", "limestone"]
      },
      {
        type: "balance",
        title: "Balance the stack",
        instructions: "Place 3 bricks. Keep the beam steady by balancing the left and right sides.",
        bricks: 3
      },
      {
        type: "pattern",
        title: "Read the wall pattern",
        instructions: "The pattern repeats two clay bricks, then one limestone brick. What comes next?",
        pattern: ["clay", "clay", "limestone", "clay", "clay", "?"],
        answer: "limestone",
        choices: ["clay", "slate", "limestone"]
      },
      {
        type: "balance",
        title: "Keep it level",
        instructions: "Place 5 bricks without letting one side get more than a brick ahead.",
        bricks: 5
      },
      {
        type: "pattern",
        title: "Finish the final course",
        instructions: "Repeat the three-brick sequence: slate, clay, limestone.",
        pattern: ["slate", "clay", "limestone", "slate", "clay", "?"],
        answer: "limestone",
        choices: ["clay", "slate", "limestone"]
      },
      {
        type: "balance",
        title: "Master mason",
        instructions: "Place 7 bricks. Keep both sides within one brick of balance.",
        bricks: 7
      }
    ];
    var gameLabels = {
      clay: "Clay brick",
      slate: "Slate brick",
      limestone: "Limestone brick"
    };
    var gamePromotions = {
      chimney: {
        title: "Check your chimney once a year.",
        message: "An annual inspection can catch creosote buildup, damaged mortar, or weather wear. Ask about chimney inspection and sweeping services.",
        action: "Request a free chimney estimate",
        service: "Chimney Inspection & Sweeping"
      },
      mortar: {
        title: "See cracked or missing mortar?",
        message: "Open mortar joints can let moisture into brickwork. We analyze existing mortar and work toward a close visual match, though color and texture can vary.",
        action: "Get a free tuckpointing estimate",
        service: "Tuckpointing & Mortar Matching"
      },
      estimate: {
        title: "Have a masonry project in mind?",
        message: "From chimney restoration and tuckpointing to brick and stone repairs, ask Schneider & Son for a free written estimate.",
        action: "Request a free written estimate"
      }
    };
    var gameIndex = 0;
    var stackBalance = 0;
    var stackPlaced = 0;
    var leftPile;
    var rightPile;
    var balanceBeam;
    var balanceReadout;

    function createGameButton(label, className, onClick) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.textContent = label;
      button.addEventListener("click", onClick);
      return button;
    }

    function createBrick(color) {
      var brick = document.createElement("span");
      brick.className = "brick-game-brick brick-game-brick--" + color;
      brick.setAttribute("aria-hidden", "true");
      return brick;
    }

    function renderGamePromotion(promotion) {
      var heading = gamePromo.querySelector("h4");
      var message = gamePromo.querySelector(".brick-game-promo-message");
      var action = gamePromo.querySelector("a");
      heading.textContent = promotion.title;
      message.textContent = promotion.message;
      action.textContent = promotion.action;
      if (promotion.service) {
        action.setAttribute("data-select-service", promotion.service);
      } else {
        action.removeAttribute("data-select-service");
      }
      gamePromo.hidden = false;
    }

    function showNextLevel() {
      gameControls.textContent = "";
      gameContinue.textContent = "";
      gamePromo.hidden = true;
      if (gameIndex === gameLevels.length - 1) {
        gameLevelLabel.textContent = "All 6 levels complete";
        gameTitle.textContent = "Master mason!";
        gameInstructions.textContent = "You completed every pattern and kept every stack standing.";
        gameBoard.textContent = "Well built!";
        gameFeedback.textContent = "Nice work. Play again whenever you like.";
        renderGamePromotion(gamePromotions.estimate);
        gameTitle.focus();
        return;
      }

      gameFeedback.textContent = "Well done! Your next challenge is ready.";
      if (gameIndex === 1) {
        renderGamePromotion(gamePromotions.chimney);
      } else if (gameIndex === 3) {
        renderGamePromotion(gamePromotions.mortar);
      }
      var nextButton = createGameButton("Next level", "brick-game-choice", function () {
        gameIndex += 1;
        renderGameLevel();
        gameTitle.focus();
      });
      gameContinue.appendChild(nextButton);
      gameTitle.focus();
    }

    function renderPatternLevel(level) {
      var pattern = document.createElement("div");
      var spokenPattern = [];
      pattern.className = "brick-game-pattern";
      pattern.setAttribute("role", "img");

      level.pattern.forEach(function (color) {
        if (color === "?") {
          var slot = document.createElement("span");
          slot.className = "brick-game-slot";
          slot.textContent = "?";
          pattern.appendChild(slot);
          spokenPattern.push("missing brick");
        } else {
          pattern.appendChild(createBrick(color));
          spokenPattern.push(gameLabels[color]);
        }
      });

      pattern.setAttribute("aria-label", "Wall pattern: " + spokenPattern.join(", "));
      gameBoard.appendChild(pattern);

      level.choices.forEach(function (choice) {
        gameControls.appendChild(createGameButton(gameLabels[choice], "brick-game-choice", function () {
          if (choice !== level.answer) {
            gameFeedback.textContent = "Not quite. Look at the repeating pattern and try again.";
            return;
          }

          var missingSlot = gameBoard.querySelector(".brick-game-slot");
          if (missingSlot) {
            missingSlot.className = "brick-game-brick brick-game-brick--" + choice;
            missingSlot.textContent = "";
            missingSlot.setAttribute("aria-hidden", "true");
          }
          gameBoard.querySelector(".brick-game-pattern").setAttribute(
            "aria-label",
            "Completed wall pattern: " + level.pattern.map(function (color) {
              return gameLabels[color === "?" ? choice : color];
            }).join(", ")
          );
          showNextLevel();
        }));
      });
    }

    function updateBalanceReadout() {
      var leftCount = leftPile.children.length;
      var rightCount = rightPile.children.length;
      var balanceText = Math.abs(stackBalance) > 1 ? "The stack toppled." : "The beam is steady.";
      balanceBeam.style.transform = "rotate(" + (stackBalance * 4) + "deg)";
      balanceReadout.textContent = "Left: " + leftCount + " bricks. Right: " + rightCount + " bricks. " + balanceText;
    }

    function retryStackLevel() {
      renderGameLevel();
      gameControls.querySelector("button").focus();
    }

    function placeStackBrick(side, level) {
      var pile = side === "left" ? leftPile : rightPile;
      pile.appendChild(createBrick("clay"));
      stackBalance += side === "left" ? -1 : 1;
      stackPlaced += 1;
      updateBalanceReadout();

      if (Math.abs(stackBalance) > 1) {
        gameFeedback.textContent = "The stack tipped. Try again and alternate sides to keep it balanced.";
        gameControls.textContent = "";
        gameControls.appendChild(createGameButton("Retry this level", "brick-game-choice", retryStackLevel));
        return;
      }

      if (stackPlaced === level.bricks) {
        showNextLevel();
      } else {
        gameFeedback.textContent = "Brick " + stackPlaced + " of " + level.bricks + " placed. Keep the beam steady.";
      }
    }

    function renderBalanceLevel(level) {
      var balance = document.createElement("div");
      var leftColumn = document.createElement("div");
      var rightColumn = document.createElement("div");
      var leftLabel = document.createElement("span");
      var rightLabel = document.createElement("span");
      var pivot = document.createElement("div");
      balance.className = "brick-game-balance";
      balance.setAttribute("aria-hidden", "true");
      balanceBeam = document.createElement("div");
      balanceBeam.className = "brick-game-balance-beam";
      leftColumn.className = "brick-game-stack-column";
      rightColumn.className = "brick-game-stack-column";
      leftPile = document.createElement("div");
      rightPile = document.createElement("div");
      leftPile.className = "brick-game-pile";
      rightPile.className = "brick-game-pile";
      leftLabel.className = "brick-game-side-label";
      rightLabel.className = "brick-game-side-label";
      leftLabel.textContent = "Left";
      rightLabel.textContent = "Right";
      pivot.className = "brick-game-pivot";
      balanceReadout = document.createElement("p");
      balanceReadout.className = "brick-game-balance-readout";

      leftColumn.appendChild(leftPile);
      leftColumn.appendChild(leftLabel);
      rightColumn.appendChild(rightPile);
      rightColumn.appendChild(rightLabel);
      balance.appendChild(balanceBeam);
      balance.appendChild(leftColumn);
      balance.appendChild(pivot);
      balance.appendChild(rightColumn);
      gameBoard.appendChild(balance);
      gameBoard.appendChild(balanceReadout);
      updateBalanceReadout();

      gameControls.appendChild(createGameButton("Place left", "brick-game-choice brick-game-choice--side", function () {
        placeStackBrick("left", level);
      }));
      gameControls.appendChild(createGameButton("Place right", "brick-game-choice brick-game-choice--side", function () {
        placeStackBrick("right", level);
      }));
      gameFeedback.textContent = "Brick 0 of " + level.bricks + " placed.";
    }

    function renderGameLevel() {
      var level = gameLevels[gameIndex];
      stackBalance = 0;
      stackPlaced = 0;
      gameLevelLabel.textContent = "Level " + (gameIndex + 1) + " of " + gameLevels.length;
      gameTitle.textContent = level.title;
      gameInstructions.textContent = level.instructions;
      gameBoard.textContent = "";
      gameControls.textContent = "";
      gameContinue.textContent = "";
      gamePromo.hidden = true;
      gameFeedback.textContent = "";

      if (level.type === "pattern") {
        renderPatternLevel(level);
      } else {
        renderBalanceLevel(level);
      }
    }

    gameReset.addEventListener("click", function () {
      gameIndex = 0;
      renderGameLevel();
      gameTitle.focus();
    });

    renderGameLevel();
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
