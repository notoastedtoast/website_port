/* =====================================================================
   script.js — shared JavaScript
   This file is loaded at the bottom of EVERY page (<script src="script.js">).
   It does four small jobs that every page needs:
     1. Highlight the menu link of the page you are currently on.
     2. Draw a trail of little sparkles that follow the mouse.
     3. Show a tooltip (small dark label) when you hover over a chart.
     4. A text-size button (accessibility) for people who need bigger text.
   ===================================================================== */


/* ---------- 1. Highlight the current page in the menu ---------- */

// location.pathname is the address of the page, e.g. "/website_port/info.html".
// split("/") cuts it into pieces at every "/", and pop() takes the last piece: "info.html".
// If the address ends with "/" there is no file name, so we use "index.html" instead.
const currentPage = location.pathname.split("/").pop() || "index.html";

// querySelectorAll("nav a") finds every link inside the <nav> menu.
// forEach runs the function once for each link.
document.querySelectorAll("nav a").forEach(function (link) {
  // If this link points to the page we are on, give it the "active" class.
  // In style.css, "nav a.active" makes that button white so it stands out.
  if (link.getAttribute("href") === currentPage) link.classList.add("active");
});


/* ---------- 2. Sparkles that follow the mouse ---------- */

// Some people turn on "reduce motion" in their computer settings because
// animations make them feel sick. matchMedia checks that setting, and we
// respect it by not making sparkles at all.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The emojis we choose from at random for each sparkle.
const sparkleIcons = ["✨", "⭐", "💖", "🌟"];

// The time (in milliseconds) when we made the last sparkle.
let lastSparkle = 0;

if (!reduceMotion) {
  // "pointermove" fires every time the mouse (or a finger) moves.
  // The browser passes an event object "e" that tells us where the pointer is.
  document.addEventListener("pointermove", function (e) {
    const now = Date.now(); // current time in milliseconds

    // The mouse can fire this event hundreds of times a second.
    // We only allow one sparkle every 60 ms so the page doesn't slow down.
    if (now - lastSparkle < 60) return;
    lastSparkle = now;

    // Create a new <span> element (it isn't on the page yet).
    const s = document.createElement("span");
    s.className = "sparkle"; // style.css gives .sparkle its fade-out animation

    // Math.random() gives a number from 0 up to (not including) 1.
    // Multiplying by the list length and rounding down gives a random index.
    s.textContent = sparkleIcons[Math.floor(Math.random() * sparkleIcons.length)];

    // Put the sparkle exactly where the mouse is.
    // clientX / clientY are measured in pixels from the top-left of the window.
    s.style.left = e.clientX + "px";
    s.style.top = e.clientY + "px";

    // Add it to the page so it becomes visible.
    document.body.appendChild(s);

    // After 900 ms (when the animation has finished) delete it again,
    // otherwise thousands of invisible spans would pile up on the page.
    setTimeout(function () { s.remove(); }, 900);
  });
}


/* ---------- 3. Hover tooltip for the charts ---------- */
// Any element in the HTML that has a data-tip="..." attribute will show
// that text in a small dark box when you hover over it.
// Example from info.html:  <div class="vbar" data-tip="1-year-old cat ≈ 15 human years">

// Make ONE tooltip box and reuse it for everything (cheaper than making one per bar).
const tip = document.createElement("div");
tip.id = "tip"; // style.css: #tip is the dark rounded box, hidden until it has class "show"
document.body.appendChild(tip);

// "pointerover" fires when the mouse moves ONTO an element.
// Instead of adding a listener to every bar, we add one listener to the
// whole document and check what was hovered. This is called "event delegation"
// and it also works for bars that are created later by JavaScript.
document.addEventListener("pointerover", function (e) {
  // closest() looks at the hovered element and then its parents, and returns
  // the first one that has a data-tip attribute (or null if there is none).
  const el = e.target.closest("[data-tip]");
  if (!el) return; // not hovering a chart part, so do nothing

  tip.textContent = el.getAttribute("data-tip"); // copy the text into the box
  tip.classList.add("show");                     // make the box visible
});

// While the box is visible, move it so it follows the mouse.
document.addEventListener("pointermove", function (e) {
  if (!tip.classList.contains("show")) return;

  // Place the box 14 px to the right of the mouse, but never past the right
  // edge of the window (Math.min picks the smaller of the two numbers).
  const x = Math.min(e.clientX + 14, window.innerWidth - tip.offsetWidth - 8);
  tip.style.left = x + "px";
  tip.style.top = (e.clientY + 16) + "px"; // 16 px below the mouse
});

// "pointerout" fires when the mouse leaves an element. Hide the box, unless
// the mouse only moved onto a child of the same element (relatedTarget is
// where the mouse went to).
document.addEventListener("pointerout", function (e) {
  const el = e.target.closest("[data-tip]");
  if (el && !el.contains(e.relatedTarget)) tip.classList.remove("show");
});


/* ---------- 4. Text size button (accessibility) ----------
   Some people (for example older people or people with poor eyesight)
   need bigger text. Almost every size in style.css uses "rem", which means
   "relative to the font size of the <html> element". So by changing ONE
   value, the font size of <html>, the whole site grows or shrinks.
   The choice is saved in localStorage, so it is remembered on every page
   and the next time the site is opened. */

const sizes = ["100%", "115%", "130%"];          // normal, bigger, biggest
const sizeLabels = ["A", "A+", "A++"];           // what the button shows

// Read the saved choice (a position in the list). Number(null) is 0, so
// if nothing was saved yet we start at 0 = normal size.
let sizeIndex = Number(localStorage.getItem("textSize")) || 0;

const sizeButton = document.createElement("button");
sizeButton.id = "text-size";        // style.css pins it to the bottom-right corner
sizeButton.className = "btn";
sizeButton.title = "Đổi cỡ chữ";    // tooltip text built into the browser
sizeButton.setAttribute("aria-label", "Đổi cỡ chữ");  // read out by screen readers
document.body.appendChild(sizeButton);

// Apply the current size to the page and update the button text.
function applyTextSize() {
  document.documentElement.style.fontSize = sizes[sizeIndex];  // documentElement = <html>
  sizeButton.textContent = "🔠 " + sizeLabels[sizeIndex];
}

sizeButton.addEventListener("click", function () {
  // Go to the next size; % wraps from the last size back to the first.
  sizeIndex = (sizeIndex + 1) % sizes.length;
  localStorage.setItem("textSize", sizeIndex);  // remember the choice
  applyTextSize();
});

applyTextSize();  // apply the saved size as soon as the page loads
