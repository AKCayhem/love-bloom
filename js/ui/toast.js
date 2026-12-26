/** The small popup that names a language and shows its phrase. */
const toast = document.getElementById("toast");
let hideTimer;

export function showToast({ title, status, phrase = "", isNew = false }) {
  toast.className = "on" + (isNew ? " new" : "");
  toast.innerHTML = "<b></b><em></em><span></span>";
  toast.children[0].textContent = title;
  toast.children[1].textContent = phrase;
  toast.children[2].textContent = status;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hideToast, 2800);
}

export function hideToast() {
  toast.className = "";
}
