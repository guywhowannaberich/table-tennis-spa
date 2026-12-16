import { openModal } from "./modal.js";
import { getImages } from "../services/imageService.js";
import { t } from "../i18n/i18n.js";
import { escapeHtml } from "../fn/escapeHtml.js";

// 2.8 Зургийн modal — тэмцээний зурагт хуудас, хуваарь, шагналын зураг.
// Зургийн дугаар (2 / 3), ← → товч болон гарын сумаар солино, доор жижиг зургууд.
export function openImageModal(tr, start = 0) {
  const images = getImages(tr.id);
  let index = Math.min(start, Math.max(images.length - 1, 0));

  const modal = openModal({
    id: "imageModal",
    className: "app-image-modal",
    content: `
      <div class="modal-content">
        <p class="app-image-title">${escapeHtml(tr.name)}</p>
        ${images.length
          ? `<figure class="app-image-frame">
              <img id="imageModalImg" alt="" />
              <button class="app-image-nav is-prev" type="button" data-step="-1" aria-label="${t("img.prev")}"><i class="fas fa-chevron-left"></i></button>
              <button class="app-image-nav is-next" type="button" data-step="1" aria-label="${t("img.next")}" autofocus><i class="fas fa-chevron-right"></i></button>
            </figure>
            <div class="app-image-thumbs">${images.map((im, i) => `<button type="button" data-index="${i}"><img src="${im.thumb}" alt="" /></button>`).join("")}</div>
            <p class="app-image-meta"><span id="imageModalCount"></span><span id="imageModalKind"></span></p>`
          : `<p class="notification is-light">${t("img.none")}</p>`}
      </div>`,
    onKey: (e) => {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    },
  });

  function show(i) {
    if (!images.length) return;
    index = (i + images.length) % images.length;
    const img = modal.querySelector("#imageModalImg");
    img.src = images[index].full;
    img.alt = `${tr.name} — ${t("img.kind." + images[index].kind)}`;
    modal.querySelector("#imageModalCount").textContent = `${index + 1} / ${images.length}`;
    modal.querySelector("#imageModalKind").textContent = t("img.kind." + images[index].kind);
    modal.querySelectorAll(".app-image-thumbs button").forEach((b, k) => b.classList.toggle("is-active", k === index));
  }

  modal.querySelectorAll("[data-step]").forEach((btn) => btn.addEventListener("click", () => show(index + Number(btn.dataset.step))));
  modal.querySelectorAll("[data-index]").forEach((btn) => btn.addEventListener("click", () => show(Number(btn.dataset.index))));
  show(index);
}

// Хуудасны data-gallery товчнуудыг modal-тай холбоно
export function bindGallery(root, findTournament) {
  root.querySelectorAll("[data-gallery]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const tr = findTournament(btn.dataset.gallery);
      if (tr) openImageModal(tr, Number(btn.dataset.start || 0));
    })
  );
}
