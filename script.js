
// =====================================
// GRUNDELEMENTE
// =====================================

const sides = {
  left: document.getElementById("sideLeft"),
  right: document.getElementById("sideRight")
};

const tracks = {
  left: sides.left.querySelector(".sections-track"),
  right: sides.right.querySelector(".sections-track")
};

const website = document.getElementById("website");

const SECTION_NAMES = [
  "about",
  "font",
  "letters",
  "images",
  "characters"
];

const availableLetters = ["R", "E", "N", "Z"];

const giantLetters = {
  left: document.getElementById("giantR"),
  right: document.getElementById("giantE")
};

const MAX_SECTIONS = 15;
const EDGE_THRESHOLD = 2;
const SCROLL_EASE = 0.14;

// =====================================
// BLUR-EINSTELLUNGEN
// =====================================

// Maximale Unschärfe in Pixel
const MAX_BLUR = 6;

// Minimale und maximale Konturstärke
const MIN_STROKE = 2;
const MAX_STROKE = 4;

// =====================================
// UNABHÄNGIGE SEITENZUSTÄNDE
// =====================================

const expressionState = {
  left: 0,
  right: 100
};

const blurState = {
  left: 0,
  right: 0
};

const letterState = {
  left: 0,
  right: 1
};

const templates = {
  left: {},
  right: {}
};

const indexOpen = {
  left: false,
  right: false
};

const scrollLocks = {
  left: false,
  right: false
};

let activeScrollSide = null;
let syncFrame = null;

// =====================================
// CHATVERLAUF
// =====================================

const CHAT_MESSAGES = [
  {
    side: "left",
    time: "15.11.2026, 20:32",
    text: [
      "Nach deinem Geburtstag habe ich ja dein k für meinen Kurs mitgenommen und das in einem Tool wo man Schriften machen kann angelegt und von dem k ausgehend ein paar andere Buchstaben gemacht"
    ]
  },
  {
    side: "left",
    time: "15.11.2026, 20:38",
    text: [
      "Generell sollen wir in dem Kurs eine Schrift mit zwei Schriftschnitten, sodass dazwischen eine Animation entsteht und eine Präsentation der Schrift machen. Ich hab in meinem Master bisschen das Leitthema collaboration und hätte voll Lust und glaube auch, dass das ganz gut passen würde, das Projekt mit dir zusammen zu machen."
    ]
  },
  {
    side: "right",
    time: "21:09",
    text: [
      "Haha wie geil , Ja klar können wir machen. Ich checke glaub ich nicht ganz was du mit Übergängen meinst, das die als Animation fließend ineinander übergehen vllt ?"
    ]
  },
  {
    side: "right",
    time: "",
    text: [
      "Ich weiß auch leider nicht was ein Schriftschnitt ist"
    ]
  },
  {
    side: "right",
    time: "19.11.2026, 21:05",
    text: [
      "Heute: Skizzen schicken",
      "Freitag: Buchstaben entwerfen - Absprache",
      "Sonntag: Alphabet zeichnen nach Style"
    ]
  },
  {
    side: "right",
    time: "",
    text: [
      "Dokumentation, welche Vorgehensweise (stichpkts , Bilder , inspo , mit Erklärung, sprana)",
      "Warum generell an typo interessiert , und selbst Buchstaben zeichnen , emotionale Ebene"
    ]
  },
  {
    side: "left",
    time: "20.11.2026, 19:57",
    text: [
      "Hier hab ich den Buchstaben nicht erkannt, fand aber die Form allgemein nice"
    ]
  },
  {
    side: "right",
    time: "22.11.2026, 11:06",
    text: [
      "Ich finde die Buchstaben sollten bisschen aussehen wie Insekten"
    ]
  },
  {
    side: "right",
    time: "22.11.2026, 11:06",
    text: [
      "Gottesanbeterinnen mäßig"
    ]
  },
  {
    side: "right",
    time: "22.11.2026, 11:06",
    text: [
      "Und eklig auch"
    ]
  },
  {
    side: "right",
    time: "22.11.2026, 11:07",
    text: [
      "Als wären die Buchstaben auf irgendeine Weise klebrig oder sowas"
    ]
  },
  {
    side: "left",
    time: "22.11.2026, 12:03",
    text: [
      "Geil!!!!!!"
    ]
  },
  {
    side: "left",
    time: "22.11.2026, 12:03",
    text: [
      "Find ich mega"
    ]
  },
  {
    side: "left",
    time: "22.11.2026, 12:03",
    text: [
      "Meinst du, du schaffst es dazu schon ein paar Beispiele zu machen"
    ]
  },
  {
    side: "right",
    time: "22.11.2026, 12:29",
    text: [
      "Vllt auch neben Insekten irgendwie formen die Insekten gut finden würden.",
      "Kram den sich eine Ameise ins Wohnzimmer hängen würde"
    ]
  }
];

// =====================================
// CHAT ERSTELLEN
// =====================================

function createChatMessage(data) {
  const message = document.createElement("div");

  message.className =
    `message ${data.side === "left" ? "sent" : "received"}`;

  data.text.forEach(paragraph => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    message.appendChild(p);
  });

  if (data.time) {
    const time = document.createElement("span");
    time.className = "message-time";
    time.textContent = data.time;
    message.appendChild(time);
  }

  return message;
}

function initializeChat(section, sideName) {
  const chat = section.querySelector(".chat");

  if (!chat || chat.dataset.ready === "true") {
    return;
  }

  const fragment = document.createDocumentFragment();

  CHAT_MESSAGES.forEach((data, index) => {
    const row = document.createElement("div");

    row.className = "chat-row";
    row.dataset.chatIndex = String(index);

    if (data.side === sideName) {
      row.appendChild(createChatMessage(data));
    } else {
      row.classList.add("is-empty");
      row.setAttribute("aria-hidden", "true");
    }

    fragment.appendChild(row);
  });

  chat.appendChild(fragment);
  chat.dataset.ready = "true";
}

// =====================================
// CHAT-HÖHEN SYNCHRONISIEREN
// =====================================

let chatLayoutFrame = null;

function scheduleChatLayout() {
  if (chatLayoutFrame !== null) return;

  chatLayoutFrame = requestAnimationFrame(() => {
    chatLayoutFrame = null;
    synchronizeChatHeights();
  });
}

function synchronizeChatHeights() {
  const allChatSections = {
    left: Array.from(
      sides.left.querySelectorAll(".about-section")
    ),
    right: Array.from(
      sides.right.querySelectorAll(".about-section")
    )
  };

  const allRows = [
    ...sides.left.querySelectorAll(".chat-row"),
    ...sides.right.querySelectorAll(".chat-row")
  ];

  allRows.forEach(row => {
    row.style.height = "";
    row.style.minHeight = "";
  });

  const heights = CHAT_MESSAGES.map((data, index) => {
    const matchingRows = allChatSections[data.side]
      .flatMap(section =>
        Array.from(
          section.querySelectorAll(
            `.chat-row[data-chat-index="${index}"]`
          )
        )
      );

    let maxHeight = 1;

    matchingRows.forEach(row => {
      const message = row.querySelector(".message");

      if (message) {
        maxHeight = Math.max(
          maxHeight,
          Math.ceil(message.getBoundingClientRect().height)
        );
      }
    });

    return maxHeight;
  });

  allRows.forEach(row => {
    const index = Number(row.dataset.chatIndex);

    row.style.height = `${heights[index]}px`;
    row.style.minHeight = `${heights[index]}px`;
  });
}

// =====================================
// HILFSFUNKTIONEN
// =====================================

function clamp(value, min, max) {
  return Math.max(
    min,
    Math.min(max, Number(value))
  );
}

// =====================================
// VORLAGEN SPEICHERN
// =====================================

function storeTemplates() {
  Object.entries(tracks).forEach(([sideName, track]) => {
    track.querySelectorAll(".content-section")
      .forEach(section => {
        const name = section.dataset.section;

        if (!templates[sideName][name]) {
          templates[sideName][name] =
            section.cloneNode(true);
        }
      });
  });
}

storeTemplates();

// =====================================
// CHARACTERS
// =====================================

function createCharacterSet(container, sideName) {
  if (container.dataset.ready === "true") return;

  const grid = document.createElement("div");
  grid.className = "character-grid";

  Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ").forEach(char => {
    const span = document.createElement("span");

    span.className = "character";
    span.textContent = char;

    if (availableLetters.includes(char)) {
      span.classList.add("variable-character");

      span.style.fontVariationSettings =
        `"EXPR" ${expressionState[sideName]}`;
    }

    grid.appendChild(span);
  });

  container.appendChild(grid);
  container.dataset.ready = "true";
}

// =====================================
// EXPRESSION LINKS / RECHTS
// =====================================

function setEXPR(sideName, value) {
  expressionState[sideName] =
    clamp(value, 0, 100);

  const side = sides[sideName];
  const expr = expressionState[sideName];

  side.querySelectorAll(
    ".experiment-text, .variable-character"
  ).forEach(element => {
    element.style.fontVariationSettings =
      `"EXPR" ${expr}`;
  });

  side.querySelectorAll(".expr-slider")
    .forEach(slider => {
      slider.value = expr;
    });

  giantLetters[sideName].style.fontVariationSettings =
    `"EXPR" ${expr}`;

  updateGiantLetters();
}

// =====================================
// BLUR + KONTURSTÄRKE LINKS / RECHTS
// =====================================

function getBlurSettings(sideName) {
  const progress = blurState[sideName] / 100;

  return {
    blur: progress * MAX_BLUR,
    strokeWidth:
      MIN_STROKE +
      progress * (MAX_STROKE - MIN_STROKE)
  };
}

function setBlur(sideName, value) {
  blurState[sideName] =
    clamp(value, 0, 100);

  const { blur, strokeWidth } =
    getBlurSettings(sideName);

  const letter = giantLetters[sideName];

  // Unschärfe live verändern
  letter.style.filter = `blur(${blur}px)`;

  // Kontur gleichzeitig leicht verdicken
  letter.style.webkitTextStrokeWidth =
    `${strokeWidth}px`;

  // Alle Slider auf derselben Seite aktualisieren
  sides[sideName]
    .querySelectorAll(".stroke-slider")
    .forEach(slider => {
      slider.value = blurState[sideName];
    });

  updateGiantLetters();
}

// =====================================
// BUCHSTABEN WECHSELN
// =====================================

function changeLetter(sideName, direction) {
  letterState[sideName] = (
    letterState[sideName] +
    direction +
    availableLetters.length
  ) % availableLetters.length;

  giantLetters[sideName].textContent =
    availableLetters[letterState[sideName]];

  updateGiantLetters();
}

// =====================================
// KATEGORIEN INITIALISIEREN
// =====================================

function initializeSection(section, sideName) {
  initializeChat(section, sideName);

  const characterSet =
    section.querySelector(".character-set");

  if (characterSet) {
    createCharacterSet(characterSet, sideName);
  }

  section.querySelectorAll(".expr-slider")
    .forEach(slider => {
      slider.value = expressionState[sideName];

      slider.addEventListener("input", event => {
        setEXPR(sideName, event.target.value);
      });
    });

  section.querySelectorAll(".experiment-text")
    .forEach(element => {
      element.style.fontVariationSettings =
        `"EXPR" ${expressionState[sideName]}`;
    });

  section.querySelectorAll(".variable-character")
    .forEach(element => {
      element.style.fontVariationSettings =
        `"EXPR" ${expressionState[sideName]}`;
    });

  // LETTERS: BLUR-SLIDER
  section.querySelectorAll(".stroke-slider")
    .forEach(slider => {
      slider.value = blurState[sideName];

      slider.addEventListener("input", event => {
        setBlur(sideName, event.target.value);
      });
    });

  const previous =
    section.querySelector(".letter-prev");

  const next =
    section.querySelector(".letter-next");

  if (previous) {
    previous.addEventListener("click", event => {
      event.stopPropagation();
      changeLetter(sideName, -1);
    });
  }

  if (next) {
    next.addEventListener("click", event => {
      event.stopPropagation();
      changeLetter(sideName, 1);
    });
  }

  if (section.dataset.section === "about") {
    scheduleChatLayout();
  }
}

// =====================================
// ZUFÄLLIGE KATEGORIEN
// =====================================

function randomCategory(excludeName = null) {
  const options = SECTION_NAMES.filter(
    name => name !== excludeName
  );

  return options[
    Math.floor(Math.random() * options.length)
  ];
}

function createRandomSection(sideName, excludeName) {
  const name = randomCategory(excludeName);

  const section =
    templates[sideName][name].cloneNode(true);

  initializeSection(section, sideName);

  return section;
}

// =====================================
// ENDLOSES SCROLLEN
// =====================================

function appendRandomSection(sideName) {
  const side = sides[sideName];
  const track = tracks[sideName];

  const lastName =
    track.lastElementChild?.dataset.section || null;

  const section =
    createRandomSection(sideName, lastName);

  track.appendChild(section);

  if (track.children.length > MAX_SECTIONS) {
    const first = track.firstElementChild;

    if (
      first &&
      side.scrollTop > first.offsetHeight * 2
    ) {
      const height = first.offsetHeight;
      first.remove();
      side.scrollTop -= height;
    }
  }

  if (section.dataset.section === "about") {
    scheduleChatLayout();
  }
}

function prependRandomSection(sideName) {
  const side = sides[sideName];
  const track = tracks[sideName];

  const firstName =
    track.firstElementChild?.dataset.section || null;

  const section =
    createRandomSection(sideName, firstName);

  const oldHeight = side.scrollHeight;
  const oldScroll = side.scrollTop;

  track.prepend(section);

  const addedHeight =
    side.scrollHeight - oldHeight;

  side.scrollTop = oldScroll + addedHeight;

  if (track.children.length > MAX_SECTIONS) {
    const last = track.lastElementChild;

    if (
      last &&
      last.offsetTop >
        side.scrollTop + side.clientHeight * 3
    ) {
      last.remove();
    }
  }

  if (section.dataset.section === "about") {
    scheduleChatLayout();
  }
}

function handleInfiniteScroll(sideName) {
  if (
    scrollLocks[sideName] ||
    indexOpen[sideName]
  ) return;

  const side = sides[sideName];

  const threshold =
    side.clientHeight * EDGE_THRESHOLD;

  const distanceFromBottom =
    side.scrollHeight -
    side.scrollTop -
    side.clientHeight;

  scrollLocks[sideName] = true;

  if (distanceFromBottom < threshold) {
    appendRandomSection(sideName);
  }

  if (side.scrollTop < threshold) {
    prependRandomSection(sideName);
  }

  scrollLocks[sideName] = false;
}

// =====================================
// SCROLL-SYNCHRONISIERUNG
// =====================================

function getCurrentSection(side) {
  const center =
    side.scrollTop + side.clientHeight / 2;

  const sections = Array.from(
    side.querySelectorAll(".content-section")
  );

  let current = sections[0];

  sections.forEach(section => {
    if (section.offsetTop <= center) {
      current = section;
    }
  });

  return current;
}

function getSectionProgress(side, section) {
  const center =
    side.scrollTop + side.clientHeight / 2;

  return Math.max(
    0,
    Math.min(
      1,
      (center - section.offsetTop) /
        Math.max(1, section.offsetHeight)
    )
  );
}

function findNearestMatchingSection(side, name) {
  const center =
    side.scrollTop + side.clientHeight / 2;

  const matches = Array.from(
    side.querySelectorAll(
      `[data-section="${name}"]`
    )
  );

  if (!matches.length) return null;

  return matches.reduce((nearest, section) => {
    const distance = Math.abs(
      section.offsetTop +
      section.offsetHeight / 2 -
      center
    );

    const nearestDistance = Math.abs(
      nearest.offsetTop +
      nearest.offsetHeight / 2 -
      center
    );

    return distance < nearestDistance
      ? section
      : nearest;
  });
}

function animateScrollSync() {
  if (!activeScrollSide) {
    syncFrame = null;
    return;
  }

  const sourceName = activeScrollSide;

  const targetName =
    sourceName === "left" ? "right" : "left";

  if (
    indexOpen[sourceName] ||
    indexOpen[targetName]
  ) {
    syncFrame = null;
    return;
  }

  const source = sides[sourceName];
  const target = sides[targetName];

  const sourceSection =
    getCurrentSection(source);

  if (!sourceSection) {
    syncFrame =
      requestAnimationFrame(animateScrollSync);
    return;
  }

  const name = sourceSection.dataset.section;

  let match =
    findNearestMatchingSection(target, name);

  if (!match) {
    const newSection =
      templates[targetName][name].cloneNode(true);

    initializeSection(newSection, targetName);

    tracks[targetName].appendChild(newSection);

    match = newSection;

    if (name === "about") {
      scheduleChatLayout();
    }
  }

  const progress =
    getSectionProgress(source, sourceSection);

  const desiredScroll =
    match.offsetTop +
    match.offsetHeight * progress -
    target.clientHeight / 2;

  const maxScroll =
    target.scrollHeight - target.clientHeight;

  const destination = Math.max(
    0,
    Math.min(maxScroll, desiredScroll)
  );

  const difference =
    destination - target.scrollTop;

  if (Math.abs(difference) > 0.5) {
    target.scrollTop +=
      difference * SCROLL_EASE;
  } else {
    target.scrollTop = destination;
  }

  handleInfiniteScroll(sourceName);
  handleInfiniteScroll(targetName);

  updateGiantLetters();

  syncFrame =
    requestAnimationFrame(animateScrollSync);
}

function startScrollSync(sideName) {
  if (indexOpen[sideName]) return;

  activeScrollSide = sideName;

  if (syncFrame === null) {
    syncFrame =
      requestAnimationFrame(animateScrollSync);
  }
}

// =====================================
// INDEX
// =====================================

const indexUIs = {
  left: document.querySelector(
    '.index-ui[data-side="left"]'
  ),
  right: document.querySelector(
    '.index-ui[data-side="right"]'
  )
};

function setIndexOpen(sideName, open) {
  const ui = indexUIs[sideName];
  const side = sides[sideName];

  const panel =
    ui.querySelector(".index-panel");

  const toggle =
    ui.querySelector(".index-toggle");

  indexOpen[sideName] = open;

  ui.classList.toggle("open", open);
  side.classList.toggle("index-open", open);

  toggle.setAttribute(
    "aria-expanded",
    String(open)
  );

  panel.inert = !open;

  if (open) {
    activeScrollSide = null;
  }

  updateGiantLetters();
}

function navigateToCategory(sideName, category) {
  const side = sides[sideName];
  const track = tracks[sideName];

  let section =
    findNearestMatchingSection(side, category);

  if (!section) {
    section =
      templates[sideName][category].cloneNode(true);

    initializeSection(section, sideName);
    track.appendChild(section);
  }

  setIndexOpen(sideName, false);

  side.scrollTo({
    top: section.offsetTop,
    behavior: "smooth"
  });

  startScrollSync(sideName);
}

Object.entries(indexUIs).forEach(([sideName, ui]) => {
  const toggle =
    ui.querySelector(".index-toggle");

  toggle.addEventListener("click", event => {
    event.stopPropagation();

    setIndexOpen(
      sideName,
      !indexOpen[sideName]
    );
  });

  ui.querySelectorAll(".index-panel button")
    .forEach(button => {
      button.addEventListener("click", event => {
        event.stopPropagation();

        navigateToCategory(
          sideName,
          button.dataset.target
        );
      });
    });
});

// =====================================
// GROSSE KONTURBUCHSTABEN MIT BLUR
// =====================================

function getVisibleLetterSection(side) {
  const sideRect =
    side.getBoundingClientRect();

  return Array.from(
    side.querySelectorAll(".letters-section")
  ).find(section => {
    const rect =
      section.getBoundingClientRect();

    return (
      rect.bottom > sideRect.top &&
      rect.top < sideRect.bottom
    );
  }) || null;
}

function updateSingleLetter(letter, side, sideName) {
  if (indexOpen[sideName]) {
    letter.style.display = "none";
    return;
  }

  const section =
    getVisibleLetterSection(side);

  if (!section) {
    letter.style.display = "none";
    return;
  }

  const anchor =
    section.querySelector(".letter-position");

  if (!anchor) {
    letter.style.display = "none";
    return;
  }

  letter.style.display = "block";

  letter.style.fontVariationSettings =
    `"EXPR" ${expressionState[sideName]}`;

  // Blur und Konturstärke gemeinsam berechnen
  const { blur, strokeWidth } =
    getBlurSettings(sideName);

  // Je mehr Blur, desto dicker die Kontur
  letter.style.webkitTextStrokeWidth =
    `${strokeWidth}px`;

  // Dezente Unschärfe
  letter.style.filter =
    `blur(${blur}px)`;

  const anchorRect =
    anchor.getBoundingClientRect();

  const sideRect =
    side.getBoundingClientRect();

  letter.style.transform =
    "translate(-50%, -50%) scale(1)";

  const naturalWidth = letter.offsetWidth;
  const safeMargin = 18;

  const maximumWidth =
    sideRect.width * 1.7 - safeMargin;

  const scale = Math.min(
    1,
    maximumWidth / Math.max(1, naturalWidth)
  );

  const actualWidth = naturalWidth * scale;

  let centerX =
    sideRect.left + sideRect.width / 2;

  if (sideName === "left") {
    centerX = Math.max(
      centerX,
      sideRect.left +
      safeMargin +
      actualWidth / 2
    );
  } else {
    centerX = Math.min(
      centerX,
      sideRect.right -
      safeMargin -
      actualWidth / 2
    );
  }

  letter.style.left = `${centerX}px`;
  letter.style.top = `${anchorRect.top}px`;

  letter.style.transform =
    `translate(-50%, -50%) scale(${scale})`;
}

function updateGiantLetters() {
  updateSingleLetter(
    giantLetters.left,
    sides.left,
    "left"
  );

  updateSingleLetter(
    giantLetters.right,
    sides.right,
    "right"
  );
}

// =====================================
// INITIALISIERUNG
// =====================================

Object.entries(tracks).forEach(([sideName, track]) => {
  track.querySelectorAll(".content-section")
    .forEach(section => {
      initializeSection(section, sideName);
    });
});

setEXPR("left", 0);
setEXPR("right", 100);

setBlur("left", 0);
setBlur("right", 0);

// =====================================
// INFINITE SCROLL STARTEN
// =====================================

function initializeInfiniteScroll() {
  Object.keys(sides).forEach(sideName => {
    const side = sides[sideName];

    for (let i = 0; i < 2; i++) {
      prependRandomSection(sideName);
    }

    for (let i = 0; i < 2; i++) {
      appendRandomSection(sideName);
    }

    const firstOriginalName =
      sideName === "left"
        ? "about"
        : "images";

    const original = Array.from(
      tracks[sideName].children
    ).find(section =>
      section.dataset.section === firstOriginalName
    );

    if (original) {
      side.scrollTop = original.offsetTop;
    }
  });
}

initializeInfiniteScroll();

// =====================================
// SCROLL EVENTS
// =====================================

Object.entries(sides).forEach(([sideName, side]) => {
  side.addEventListener("wheel", () => {
    startScrollSync(sideName);
  }, { passive: true });

  side.addEventListener("touchstart", () => {
    startScrollSync(sideName);
  }, { passive: true });

  side.addEventListener("scroll", () => {
    handleInfiniteScroll(sideName);
    updateGiantLetters();
  }, { passive: true });
});

// =====================================
// GESPIEGELTE CURSOR
// =====================================

const cursors = {
  left: {
    element: document.getElementById("cursorLeft"),
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0
  },

  right: {
    element: document.getElementById("cursorRight"),
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0
  }
};

let pointerActive = false;
let lastPointer = null;

function updateCursorTargets(event) {
  const x = event.clientX;
  const y = event.clientY;

  const sourceSide =
    x < window.innerWidth / 2
      ? "left"
      : "right";

  const otherSide =
    sourceSide === "left"
      ? "right"
      : "left";

  cursors[sourceSide].targetX = x;
  cursors[sourceSide].targetY = y;

  const sourceRect =
    sides[sourceSide].getBoundingClientRect();

  const otherRect =
    sides[otherSide].getBoundingClientRect();

  const relativeX =
    (x - sourceRect.left) / sourceRect.width;

  cursors[otherSide].targetX =
    otherRect.left +
    relativeX * otherRect.width;

  cursors[otherSide].targetY = y;

  lastPointer = {
    x,
    y,
    sourceSide
  };
}

function animateCursors() {
  Object.entries(cursors).forEach(([name, cursor]) => {
    const physical =
      lastPointer &&
      lastPointer.sourceSide === name;

    const ease = physical ? 1 : 0.12;

    cursor.x +=
      (cursor.targetX - cursor.x) * ease;

    cursor.y +=
      (cursor.targetY - cursor.y) * ease;

    cursor.element.style.left =
      `${cursor.x}px`;

    cursor.element.style.top =
      `${cursor.y}px`;

    cursor.element.classList.toggle(
      "visible",
      pointerActive
    );
  });

  requestAnimationFrame(animateCursors);
}

website.addEventListener("pointermove", event => {
  if (event.pointerType === "touch") return;

  pointerActive = true;
  updateCursorTargets(event);
});

website.addEventListener("pointerleave", () => {
  pointerActive = false;
  lastPointer = null;
});

// =====================================
// RESIZE UND FONT-LOADING
// =====================================

window.addEventListener("resize", () => {
  updateGiantLetters();
  scheduleChatLayout();
});

document.fonts.ready.then(() => {
  updateGiantLetters();
  scheduleChatLayout();
});

// =====================================
// START
// =====================================

scheduleChatLayout();
updateGiantLetters();
animateCursors();
