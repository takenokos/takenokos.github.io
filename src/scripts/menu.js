const button = document.querySelector(".hamburger");
const nav = document.querySelector(".nav-links");

button?.addEventListener("click", () => {
  const open = nav?.classList.toggle("expanded") ?? false;
  button.setAttribute("aria-expanded", String(open));
  button.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
});
