// Runs before the first paint: marks that JavaScript is on and applies a stored theme choice, so
// neither the controls that need JavaScript nor a dark theme appear late. It is a file, not an
// inline script, because the Content-Security-Policy allows scripts from this origin only.
document.documentElement.classList.add("js");
try {
  const theme = localStorage.getItem("theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {
  // Storage throws in some private windows; the system theme applies then.
}
