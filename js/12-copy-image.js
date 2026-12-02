/* FlowByte: Copy image: turns the flowchart into a PNG on the clipboard. */

/* ---- export the flowchart as a PNG picture ---- */
/** Draws the flowchart as a PNG picture. Copies every computed style onto a clone of the SVG so the picture looks exactly like the screen, then paints it onto a canvas at double size. */
async function makeFlowchartPng() {
  const svgElement = $("#svg"),
    bounds = svgElement.getBBox();
  if (!bounds.width) throw Error("empty");
  const padding = 24,
    left = bounds.x - padding,
    top = bounds.y - padding,
    width = bounds.width + 2 * padding,
    height = bounds.height + 2 * padding,
    scale = 2,
    svgCopy = svgElement.cloneNode(true),
    originalElements = [...svgElement.querySelectorAll("*")],
    copiedElements = [...svgCopy.querySelectorAll("*")];
  const styleProps = [
    "fill",
    "fill-opacity",
    "stroke",
    "stroke-width",
    "stroke-dasharray",
    "stroke-linecap",
    "stroke-linejoin",
    "stroke-opacity",
    "opacity",
    "font-family",
    "font-size",
    "font-weight",
    "font-style",
    "letter-spacing",
    "text-anchor",
    "dominant-baseline",
    "display",
    "visibility",
    "paint-order",
  ];
  originalElements.forEach((original, index) => {
    const copy = copiedElements[index];
    if (!copy) return;
    const computed = getComputedStyle(original);
    copy.setAttribute(
      "style",
      styleProps.map((prop) => prop + ":" + computed.getPropertyValue(prop)).join(";"),
    );
  });
  svgCopy.querySelectorAll("title,.pt").forEach((element) => element.remove());
  svgCopy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svgCopy.setAttribute("viewBox", `${left} ${top} ${width} ${height}`);
  svgCopy.setAttribute("width", width * scale);
  svgCopy.setAttribute("height", height * scale);
  svgCopy.removeAttribute("style");
  const background = getComputedStyle(document.body).getPropertyValue("--panel").trim() || "#fff",
    svgUrl = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(svgCopy)], { type: "image/svg+xml" }),
    );
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
    image.src = svgUrl;
  });
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d");
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0);
  URL.revokeObjectURL(svgUrl);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw Error("no image");
  return blob;
}
/** Copy image button: copies the flowchart picture to the clipboard, or shows it in a dialog if the browser will not allow that. */
async function copyFlowchartImage() {
  stopRun();
  if (isGcse) gcseStop();
  const savedSelection = [selectedId, selectedIds, pendingArrow];
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  draw();
  if (!$("#svg").getBBox().width) {
    [selectedId, selectedIds, pendingArrow] = savedSelection;
    draw();
    setStatus("There’s nothing to copy yet.");
    return;
  }
  /* Always copy the light-mode picture, which suits documents and printing.
     The styles are read straight away inside makeFlowchartPng, so the screen only switches for an instant. */
  const root = document.documentElement,
    screenTheme = root.dataset.theme;
  root.classList.add("snap");
  root.dataset.theme = "light";
  draw();
  const pngPromise = makeFlowchartPng();
  root.dataset.theme = screenTheme;
  draw();
  root.classList.remove("snap");
  let copied = false;
  try {
    if (navigator.clipboard && window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngPromise })]);
      copied = true;
    }
  } catch {}
  try {
    if (copied) setStatus("Picture copied. Paste it into your document (Ctrl+V).");
    else showImageDialog(await pngPromise);
  } catch {
    setStatus("The picture couldn’t be made.");
  } finally {
    [selectedId, selectedIds, pendingArrow] = savedSelection;
    draw();
  }
}
/* Copy image button. */
$("#img").onclick = copyFlowchartImage;
/** Shows the flowchart picture in a dialog so it can be copied by right-clicking it. */
function showImageDialog(blob) {
  const dialog = $("#imgd"),
    imageUrl = URL.createObjectURL(blob);
  $("#imgi").src = imageUrl;
  dialog.showModal();
  setStatus("Right-click the picture and choose Copy image.");
  dialog.onclose = () => URL.revokeObjectURL(imageUrl);
}
/* The ✕ on the picture dialog. */
$("#imgx").onclick = () => $("#imgd").close();
