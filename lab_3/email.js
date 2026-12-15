/* Drill 3 - real-time email check
   The check runs on every "input" event, so the message changes while the user types. */

// name  @  domain (letters, digits, hyphens, optional extra parts)  .  ending of 2 or more letters
//   ^[A-Za-z0-9._%+-]+      the part before @: letters, digits and . _ % + -
//   @                        exactly one @
//   [A-Za-z0-9-]+            the first part of the domain
//   (?:\.[A-Za-z0-9-]+)*     optional more parts, each starting with a dot
//   \.[A-Za-z]{2,}$          a dot and a 2+ letter ending such as com or pk
const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

const emailInput = document.getElementById("email");
const feedback = document.getElementById("email-feedback");

function setFeedback(state, message) {
  feedback.className = `feedback ${state}`;                      // neutral, ok or bad
  feedback.textContent = message;
  emailInput.classList.toggle("is-valid", state === "ok");
  emailInput.classList.toggle("is-invalid", state === "bad");
  emailInput.setAttribute("aria-invalid", state === "bad" ? "true" : "false");
}

function check() {
  const value = emailInput.value.trim();

  if (value === "") {
    setFeedback("neutral", "Start typing your email address.");       // nothing typed: no error yet
  } else if (EMAIL_PATTERN.test(value)) {
    setFeedback("ok", "\u2713 Valid email address");                  // green check
  } else {
    setFeedback("bad", "\u2717 Enter a valid email address, for example name@example.com");   // red error
  }
}

emailInput.addEventListener("input", check);

check();
