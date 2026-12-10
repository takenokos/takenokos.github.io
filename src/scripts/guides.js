// 基线标尺按真实字体度量定位：用一个贴着基线的零尺寸探针量出基线位置，
// 换字体或回退到别的字体都不用改 CSS。
function measure(el) {
  const style = getComputedStyle(el);
  const size = parseFloat(style.fontSize);
  if (!size) return;

  const probe = document.createElement("span");
  probe.style.cssText =
    "display:inline-block;width:0;height:0;vertical-align:baseline";
  el.appendChild(probe);
  const box = el.getBoundingClientRect();
  const baseline = box.bottom - probe.getBoundingClientRect().bottom;
  probe.remove();

  el.style.setProperty("--guides-baseline", `${baseline / size}em`);
}

function measureAll() {
  document.querySelectorAll("[data-guides]").forEach(measure);
}

measureAll();
document.fonts?.ready.then(measureAll);
