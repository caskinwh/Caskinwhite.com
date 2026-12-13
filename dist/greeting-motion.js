const greeting = document.querySelector(".greeting");
const [intro, name] = greeting.children;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const options = { duration: 1150, easing: "ease-in-out", iterations: 1 };
let playing = false;

async function playGreeting() {
  if (playing || reducedMotion.matches) return;
  playing = true;
  const animations = [
    intro.animate([
      { transform: "scale(1)" },
      { transform: "scale(.72, 1.08)", offset: .26 },
      { transform: "scale(1, .96)", offset: .54 },
      { transform: "scale(.9, 1.02)", offset: .72 },
      { transform: "scale(1)" },
    ], options),
    name.animate([
      { transform: "scale(1)" },
      { transform: "scale(.94, 1.02)", offset: .26 },
      { transform: "scale(.74, 1.09)", offset: .54 },
      { transform: "scale(1, .97)", offset: .77 },
      { transform: "scale(1)" },
    ], options),
  ];
  await Promise.allSettled(animations.map((animation) => animation.finished));
  playing = false;
}

document.fonts.ready.then(() => {
  playGreeting();
  greeting.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") playGreeting();
  });
});
