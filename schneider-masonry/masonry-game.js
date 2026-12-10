(function () {
  var board = document.getElementById("brick-game-board");
  var controls = document.getElementById("brick-game-controls");
  var feedback = document.getElementById("brick-game-feedback");
  var title = document.getElementById("brick-game-title");
  var instructions = document.getElementById("brick-game-instructions");
  var levelLabel = document.getElementById("brick-game-level");
  var progress = document.getElementById("brick-game-progress");
  var reset = document.getElementById("brick-game-reset");
  var promo = document.getElementById("brick-game-promo");
  var continueArea = document.getElementById("brick-game-continue");

  if (!board || !controls || !feedback || !title || !instructions || !levelLabel || !progress || !reset || !promo || !continueArea) {
    return;
  }

  var wallUnits = 12;
  var levels = [
    {
      courses: 1,
      title: "Start with a straight course",
      instructions: "Build one course above the offset foundation. Select a full brick, then tap an open spot. A vertical joint must not line up with one in the course below."
    },
    {
      courses: 2,
      title: "Keep the bond moving",
      instructions: "Build two courses. After the straight course, use half bricks at the ends to shift the next course and keep the joints staggered."
    },
    {
      courses: 3,
      title: "Finish the wall",
      instructions: "Build three courses, alternating straight and offset bonds. Place each brick so no vertical joint continues through the course below."
    }
  ];
  var promotions = [
    {
      title: "Check your chimney once a year.",
      message: "An annual inspection can catch creosote buildup, damaged mortar, or weather wear. Ask about chimney inspection and sweeping services.",
      action: "Request a free chimney estimate",
      service: "Chimney Inspection & Sweeping"
    },
    {
      title: "See cracked or missing mortar?",
      message: "Open mortar joints can let moisture into brickwork. We analyze existing mortar and work toward a close visual match, though color and texture can vary.",
      action: "Get a free tuckpointing estimate",
      service: "Tuckpointing & Mortar Matching"
    },
    {
      title: "Have a masonry project in mind?",
      message: "From chimney restoration and tuckpointing to brick and stone repairs, ask Schneider & Son for a free written estimate.",
      action: "Request a free written estimate"
    }
  ];
  var levelIndex = 0;
  var courses = [];
  var activeCourse = null;
  var inventory = { full: 0, half: 0 };
  var selectedSize = "";
  var moveHistory = [];
  var coursesLaid = 0;

  function makeCourse(bricks) {
    return { bricks: bricks };
  }

  function makeFoundation() {
    var straight = [];
    var offset = [{ start: 0, size: 1 }];
    var position;
    for (position = 0; position < wallUnits; position += 2) {
      straight.push({ start: position, size: 2 });
    }
    for (position = 1; position < wallUnits - 1; position += 2) {
      offset.push({ start: position, size: 2 });
    }
    offset.push({ start: wallUnits - 1, size: 1 });
    return [makeCourse(straight), makeCourse(offset)];
  }

  function getInventory(courseIndex) {
    return courseIndex % 2 === 0
      ? { full: 6, half: 0 }
      : { full: 5, half: 2 };
  }

  function getJoints(course) {
    var joints = {};
    course.bricks.forEach(function (brick) {
      [brick.start, brick.start + brick.size].forEach(function (position) {
        if (position > 0 && position < wallUnits) {
          joints[position] = true;
        }
      });
    });
    return joints;
  }

  function makeButton(label, className, action) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.addEventListener("click", action);
    return button;
  }

  function courseLabel(index, foundation) {
    if (foundation) {
      return index === 0 ? "Foundation · straight bond" : "Foundation · half-brick offset";
    }
    return "Course " + (index - 1) + (index % 2 === 0 ? " · straight bond" : " · half-brick offset");
  }

  function makeSlot(start) {
    var slot = makeButton("+", "brick-game-slot", function () {
      placeBrick(start);
    });
    slot.style.gridColumn = (start + 1) + " / span 1";
    slot.setAttribute("aria-label", "Open position " + (start + 1) + " in the top course");
    slot.title = "Place selected brick here";
    return slot;
  }

  function renderCourse(course, index, foundation, active) {
    var wrapper = document.createElement("div");
    var label = document.createElement("p");
    var row = document.createElement("div");
    wrapper.className = "brick-game-course-wrap";
    label.className = "brick-game-course-label";
    label.textContent = courseLabel(index, foundation);
    row.className = "brick-game-course";
    row.setAttribute("aria-label", label.textContent);

    var position = 0;
    while (position < wallUnits) {
      var brickAtStart = null;
      var insideBrick = false;
      course.bricks.forEach(function (brick) {
        if (brick.start === position) {
          brickAtStart = brick;
        } else if (position > brick.start && position < brick.start + brick.size) {
          insideBrick = true;
        }
      });

      if (brickAtStart) {
        var element = document.createElement("span");
        element.className = "brick-game-brick" + (brickAtStart.size === 1 ? " brick-game-brick--half" : "");
        element.style.gridColumn = (position + 1) + " / span " + brickAtStart.size;
        element.setAttribute("aria-hidden", "true");
        row.appendChild(element);
        position += brickAtStart.size;
      } else if (insideBrick) {
        position += 1;
      } else if (active) {
        row.appendChild(makeSlot(position));
        position += 1;
      } else {
        position += 1;
      }
    }

    wrapper.appendChild(label);
    wrapper.appendChild(row);
    return wrapper;
  }

  function renderWall() {
    board.textContent = "";
    courses.forEach(function (course, index) {
      board.appendChild(renderCourse(course, index, index < 2, false));
    });
    if (activeCourse) {
      board.appendChild(renderCourse(activeCourse, courses.length, false, true));
    }
  }

  function updateProgress() {
    progress.textContent = "Courses laid: " + coursesLaid + " / " + levels[levelIndex].courses;
  }

  function renderControls(focusSize) {
    controls.textContent = "";
    if (!activeCourse) {
      return;
    }
    ["full", "half"].forEach(function (size) {
      var name = size === "full" ? "Full brick" : "Half brick";
      var button = makeButton(
        name + " · " + inventory[size] + " left",
        "brick-game-piece-option" + (selectedSize === size ? " is-selected" : ""),
        function () {
          selectedSize = size;
          feedback.textContent = name + " selected. Tap an open position in the top course.";
          renderControls(size);
        }
      );
      button.setAttribute("data-brick-size", size);
      var preview = document.createElement("span");
      preview.className = "brick-game-piece-preview" + (size === "half" ? " brick-game-piece-preview--half" : "");
      preview.setAttribute("aria-hidden", "true");
      button.insertBefore(preview, button.firstChild);
      button.setAttribute("aria-pressed", selectedSize === size ? "true" : "false");
      button.disabled = inventory[size] === 0;
      controls.appendChild(button);
    });
    var undo = makeButton("Undo last brick", "brick-game-undo", undoLastBrick);
    undo.disabled = moveHistory.length === 0;
    controls.appendChild(undo);
    if (focusSize) {
      var focusTarget = controls.querySelector('[data-brick-size="' + focusSize + '"]');
      if (focusTarget && !focusTarget.disabled) {
        focusTarget.focus();
      }
    }
  }

  function courseIsFull() {
    var occupied = [];
    var position;
    for (position = 0; position < wallUnits; position += 1) {
      occupied.push(false);
    }
    activeCourse.bricks.forEach(function (brick) {
      var unit;
      for (unit = brick.start; unit < brick.start + brick.size; unit += 1) {
        occupied[unit] = true;
      }
    });
    return occupied.every(function (unit) { return unit; })
      && inventory.full === 0
      && inventory.half === 0;
  }

  function showPromotion(item) {
    var heading = promo.querySelector("h4");
    var message = promo.querySelector(".brick-game-promo-message");
    var action = promo.querySelector("a");
    heading.textContent = item.title;
    message.textContent = item.message;
    action.textContent = item.action;
    if (item.service) {
      action.setAttribute("data-select-service", item.service);
    } else {
      action.removeAttribute("data-select-service");
    }
    promo.hidden = false;
  }

  function completeChallenge() {
    activeCourse = null;
    renderWall();
    renderControls();
    feedback.textContent = "Course joints are staggered. The wall is complete!";
    title.textContent = levelIndex === levels.length - 1 ? "Well laid!" : "Challenge complete";
    instructions.textContent = "Nice work—your courses are complete without a continuous vertical joint.";
    levelLabel.textContent = "Challenge " + (levelIndex + 1) + " of " + levels.length + " complete";
    showPromotion(promotions[levelIndex]);
    continueArea.textContent = "";
    if (levelIndex < levels.length - 1) {
      continueArea.appendChild(makeButton("Next challenge", "brick-game-next", function () {
        levelIndex += 1;
        renderLevel();
        title.focus();
      }));
    } else {
      continueArea.appendChild(makeButton("Play again", "brick-game-next", function () {
        levelIndex = 0;
        renderLevel();
        title.focus();
      }));
    }
    updateProgress();
    title.focus();
  }

  function completeCourse() {
    courses.push(activeCourse);
    activeCourse = null;
    coursesLaid += 1;
    moveHistory = [];
    selectedSize = "";
    if (coursesLaid >= levels[levelIndex].courses) {
      completeChallenge();
      return;
    }
    activeCourse = makeCourse([]);
    inventory = getInventory(courses.length);
    feedback.textContent = "Course complete. The next course shifts its joints by half a brick.";
    updateProgress();
    renderWall();
    renderControls(inventory.full > 0 ? "full" : "half");
  }

  function placeBrick(start) {
    if (!selectedSize) {
      feedback.textContent = "Choose a full or half brick from the tray first.";
      return;
    }
    var size = selectedSize === "full" ? 2 : 1;
    if (start + size > wallUnits) {
      feedback.textContent = "That brick would extend past the wall edge. Try a half brick at the edge.";
      return;
    }
    if (inventory[selectedSize] < 1) {
      feedback.textContent = "There are no " + selectedSize + " bricks left in the tray.";
      return;
    }
    var overlaps = activeCourse.bricks.some(function (brick) {
      return start < brick.start + brick.size && start + size > brick.start;
    });
    if (overlaps) {
      feedback.textContent = "That space is already occupied. Choose another open position.";
      return;
    }
    var jointsBelow = getJoints(courses[courses.length - 1]);
    var jointConflict = [start, start + size].some(function (position) {
      return position > 0 && position < wallUnits && jointsBelow[position];
    });
    if (jointConflict) {
      feedback.textContent = "That joint would line up with one below. Shift the brick half a brick over.";
      return;
    }

    var brick = { start: start, size: size };
    activeCourse.bricks.push(brick);
    moveHistory.push(brick);
    inventory[selectedSize] -= 1;
    var focusSize = selectedSize;
    if (inventory[selectedSize] === 0) {
      selectedSize = "";
      focusSize = inventory.full > 0 ? "full" : inventory.half > 0 ? "half" : "";
    }
    feedback.textContent = "Brick placed. Keep the vertical joints staggered.";
    renderWall();
    renderControls(focusSize);
    if (courseIsFull()) {
      completeCourse();
    }
  }

  function undoLastBrick() {
    var brick = moveHistory.pop();
    if (!brick) {
      return;
    }
    var index = activeCourse.bricks.indexOf(brick);
    if (index !== -1) {
      activeCourse.bricks.splice(index, 1);
      inventory[brick.size === 2 ? "full" : "half"] += 1;
      selectedSize = brick.size === 2 ? "full" : "half";
    }
    feedback.textContent = "Last brick removed. Choose where to place it.";
    renderWall();
    renderControls(selectedSize);
  }

  function renderLevel() {
    courses = makeFoundation();
    activeCourse = makeCourse([]);
    inventory = getInventory(courses.length);
    selectedSize = "";
    moveHistory = [];
    coursesLaid = 0;
    levelLabel.textContent = "Challenge " + (levelIndex + 1) + " of " + levels.length;
    title.textContent = levels[levelIndex].title;
    instructions.textContent = levels[levelIndex].instructions;
    promo.hidden = true;
    continueArea.textContent = "";
    feedback.textContent = "Choose a brick size, then tap an open position in the top course.";
    updateProgress();
    renderWall();
    renderControls();
  }

  reset.addEventListener("click", function () {
    renderLevel();
    title.focus();
  });
  renderLevel();
})();
