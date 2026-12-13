const dancer = document.querySelector(".share-dancer");
const danceArea = dancer.parentElement;
const [still, canvas] = dancer.children;
const drawing = canvas.getContext("2d");
const danceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const frames = new Image();
const frameCount = 49;
const columns = 7;
const frameTime = 57;
const duration = frameCount * frameTime;
let danceFrame = null;
let dancedThisVisit = false;

function moveDancer(progress) {
  const travel = Math.max(0, danceArea.clientWidth - dancer.offsetLeft - dancer.offsetWidth);
  dancer.style.transform = `translateX(${travel * (1 - progress)}px)`;
}

function drawDanceFrame(frame) {
  const { width, height } = canvas;
  drawing.clearRect(0, 0, width, height);
  drawing.drawImage(frames, (frame % columns) * width, Math.floor(frame / columns) * height,
    width, height, 0, 0, width, height);
}

function stopDance() {
  if (danceFrame !== null) window.cancelAnimationFrame(danceFrame);
  danceFrame = null;
  dancer.style.transform = "";
  canvas.hidden = true;
  still.hidden = false;
}

function playDance() {
  if (danceFrame !== null || dancer.disabled) return;
  dancedThisVisit = true;
  let start;
  drawDanceFrame(0);
  still.hidden = true;
  canvas.hidden = false;
  moveDancer(0);

  function step(now) {
    start ??= now;
    const elapsed = now - start;
    if (elapsed >= duration) {
      stopDance();
      return;
    }

    const progress = elapsed / duration;
    drawDanceFrame(Math.floor(elapsed / frameTime));
    moveDancer(progress * progress * (3 - 2 * progress));
    danceFrame = window.requestAnimationFrame(step);
  }

  danceFrame = window.requestAnimationFrame(step);
}

if (drawing) {
  const heardMotionChange = () => {
    dancer.disabled = danceMotion.matches;
    if (dancer.disabled) stopDance();
    else if (!dancedThisVisit) moveDancer(0);
  };

  frames.addEventListener("load", () => {
    heardMotionChange();
    danceMotion.addEventListener("change", heardMotionChange);
    dancer.addEventListener("click", playDance);
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            stopDance();
            dancedThisVisit = false;
            if (!dancer.disabled) moveDancer(0);
          } else if (entry.intersectionRatio >= .35 && !dancedThisVisit) {
            playDance();
          }
        }
      }, { threshold: [0, .35] });
      observer.observe(danceArea);
    } else {
      playDance();
    }
  });
  frames.src = "images/share-dancer-frames.webp";
}
