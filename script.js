// Shared bits for every page: highlight the current nav link + sparkle trail

// Highlight the nav link for the page we are on
const currentPage = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll("nav a").forEach(function (link) {
  if (link.getAttribute("href") === currentPage) link.classList.add("active");
});

// Little sparkles that follow the mouse (skipped if the user prefers less motion)
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sparkleIcons = ["✨", "⭐", "💖", "🌟"];
let lastSparkle = 0;

if (!reduceMotion) {
  document.addEventListener("pointermove", function (e) {
    const now = Date.now();
    if (now - lastSparkle < 60) return; // don't make too many
    lastSparkle = now;

    const s = document.createElement("span");
    s.className = "sparkle";
    s.textContent = sparkleIcons[Math.floor(Math.random() * sparkleIcons.length)];
    s.style.left = e.clientX + "px";
    s.style.top = e.clientY + "px";
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 900);
  });
}
