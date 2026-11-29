// Runs before the first paint: marks that JavaScript is on and applies a stored theme choice, so
// neither the controls that need JavaScript nor a dark theme appear late. The build inlines this
// file into every page and allows it in the Content-Security-Policy by its SHA-256 hash, so it
// costs no extra request and no other inline script can run.
document.documentElement.classList.add("js");
try {
  const theme = localStorage.getItem("theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {
  // Storage throws in some private windows; the system theme applies then.
}
