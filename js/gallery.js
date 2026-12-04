const IMAGE_EXTS = /\.(jpe?g|png|gif|webp|avif|svg)$/i;

const miyawakiContainer = document.getElementById("gallery-miyawaki");
const gvanContainer = document.getElementById("gallery-gvan");
const cogenticContainer = document.getElementById("gallery-cogentic");
const healthContainer = document.getElementById("gallery-health");
const womenStemContainer = document.getElementById("gallery-women-stem");
const cleanlinessContainer = document.getElementById("gallery-cleanliness");
const lakshmangarhContainer = document.getElementById("gallery-lakshmangarh");
const ps1Container = document.getElementById("gallery-ps1-wistem");
const convergenceContainer = document.getElementById("gallery-convergence");
const emptyMsg = document.getElementById("gallery-empty-msg");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCloseBtn = document.getElementById("lightbox-close");
const lightboxPrevBtn = document.getElementById("lightbox-prev");
const lightboxNextBtn = document.getElementById("lightbox-next");
let galleryImages = [];
let currentIndex = 0;

const getGalleryVariantClass = (index) => {
    const blockIndex = Math.floor(index / 3);
    const positionInBlock = index % 3;
    const isEvenBlock = blockIndex % 2 === 0;

    if (isEvenBlock) {
        if (positionInBlock === 0) return "gallery-item--hero-left";
        if (positionInBlock === 1) return "gallery-item--stack-right-top";
        return "gallery-item--stack-right-bottom";
    }

    if (positionInBlock === 0) return "gallery-item--stack-left-top";
    if (positionInBlock === 1) return "gallery-item--hero-right";
    return "gallery-item--stack-left-bottom";
};


function renderSectionGallery(images, container, sectionOffset) {
    if (!container) return;
    container.textContent = "";
    images.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "gallery-item " + getGalleryVariantClass(index);
        card.setAttribute("tabindex", "0");
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", item.alt || "Gallery photo " + (sectionOffset + index + 1));
        card.dataset.galleryIndex = String(sectionOffset + index);
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.alt || "Gallery photo " + (sectionOffset + index + 1);
        img.loading = "lazy";
        img.decoding = "async";
        card.appendChild(img);
        container.appendChild(card);
    });
}

function openLightbox(index) {
    currentIndex = index;
    const item = galleryImages[index];
    resetZoom();
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt || "Gallery photo " + (index + 1);
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeLightbox() {
    resetZoom();
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
    lightboxImg.removeAttribute("src");
}

function showPrev() {
    currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
    openLightbox(currentIndex);
}

function showNext() {
    currentIndex = (currentIndex + 1) % galleryImages.length;
    openLightbox(currentIndex);
}


fetch("gallery/images.json")
    .then((res) => {
        if (!res.ok) throw new Error("Could not load gallery/images.json");
        return res.json();
    })
    .then((sections) => {
        if (!sections || typeof sections !== "object") throw new Error("Invalid gallery data");
        let allImages = [];
        let offset = 0;

        const convergenceList = Array.isArray(sections["Convergence 2026"]) ? sections["Convergence 2026"] : [];
        const convergenceImages = convergenceList
            .filter((name) => IMAGE_EXTS.test(name) || /^https?:\/\//i.test(name))
            .map((name, index) => ({
                src: /^https?:\/\//i.test(name) ? name : "gallery/" + encodeURI(name),
                alt: "Convergence 2026 image " + (index + 1),
            }));
        renderSectionGallery(convergenceImages, convergenceContainer, offset);
        allImages = allImages.concat(convergenceImages);
        offset += convergenceImages.length;

        // Miyawaki Section
        const miyawakiList = Array.isArray(sections["Miyawaki Awareness Talk"]) ? sections["Miyawaki Awareness Talk"] : [];
        const miyawakiImages = miyawakiList
            .filter((name) => IMAGE_EXTS.test(name) || /^https?:\/\//i.test(name))
            .map((name) => ({ src: /^https?:\/\//i.test(name) ? name : "gallery/" + name }));
        renderSectionGallery(miyawakiImages, miyawakiContainer, offset);
        allImages = allImages.concat(miyawakiImages);
        offset += miyawakiImages.length;

        // GVan Section
        const gvanList = Array.isArray(sections["GVan Forestation Drive"]) ? sections["GVan Forestation Drive"] : [];
        const gvanImages = gvanList
            .filter((name) => IMAGE_EXTS.test(name) || /^https?:\/\//i.test(name))
            .map((name) => ({ src: /^https?:\/\//i.test(name) ? name : "gallery/" + encodeURI(name) }));
        renderSectionGallery(gvanImages, gvanContainer, offset);
        allImages = allImages.concat(gvanImages);
        offset += gvanImages.length;

        [
            ["Cleanliness Drive", cleanlinessContainer],
            ["Lakshmangarh Plantation", lakshmangarhContainer],
            ["PS1 WiSTEM", ps1Container],
            ["Cogentic", cogenticContainer],
            ["Health", healthContainer],
        ].forEach(([key, container]) => {
            const list = Array.isArray(sections[key]) ? sections[key] : [];
            const imgs = list
                .filter((name) => IMAGE_EXTS.test(name) || /^https?:\/\//i.test(name))
                .map((name) => ({ src: /^https?:\/\//i.test(name) ? name : "gallery/" + encodeURI(name) }));
            renderSectionGallery(imgs, container, offset);
            allImages = allImages.concat(imgs);
            offset += imgs.length;
        });

        // Women in STEM Section
        const womenStemList = Array.isArray(sections["Women in STEM Talk at DROID7.0"]) ? sections["Women in STEM Talk at DROID7.0"] : [];
        const womenStemImages = womenStemList
            .filter((name) => IMAGE_EXTS.test(name) || /^https?:\/\//i.test(name))
            .map((name) => ({ src: /^https?:\/\//i.test(name) ? name : "gallery/" + name }));
        renderSectionGallery(womenStemImages, womenStemContainer, offset);
        allImages = allImages.concat(womenStemImages);

        galleryImages = allImages;
        if (galleryImages.length === 0) {
            emptyMsg.classList.remove("is-hidden");
        } else {
            emptyMsg.classList.add("is-hidden");
        }
    })
    .catch(() => {
        emptyMsg.textContent = "Unable to load gallery. Please try again later.";
        emptyMsg.classList.remove("is-hidden");
    });


[convergenceContainer, miyawakiContainer, gvanContainer, cogenticContainer, healthContainer, cleanlinessContainer, lakshmangarhContainer, ps1Container, womenStemContainer].forEach((sectionContainer) => {
    if (!sectionContainer) return;
    sectionContainer.addEventListener("click", (e) => {
        const card = e.target.closest(".gallery-item");
        if (!card || !sectionContainer.contains(card)) return;
        const idx = Number(card.dataset.galleryIndex);
        if (Number.isInteger(idx)) openLightbox(idx);
    });
});


[convergenceContainer, miyawakiContainer, gvanContainer, cogenticContainer, healthContainer, cleanlinessContainer, lakshmangarhContainer, ps1Container, womenStemContainer].forEach((sectionContainer) => {
    if (!sectionContainer) return;
    sectionContainer.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const card = e.target.closest(".gallery-item");
        if (!card || !sectionContainer.contains(card)) return;
        e.preventDefault();
        const idx = Number(card.dataset.galleryIndex);
        if (Number.isInteger(idx)) openLightbox(idx);
    });
});

lightboxCloseBtn.addEventListener("click", closeLightbox);
lightboxPrevBtn.addEventListener("click", showPrev);
lightboxNextBtn.addEventListener("click", showNext);
lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
});
const MAX_ZOOM = 5;
const DOUBLE_TAP_ZOOM = 2.5;
let zoomScale = 1;
let zoomX = 0;
let zoomY = 0;

function clampZoomPan() {
    const maxX = Math.max(0, (lightboxImg.offsetWidth * zoomScale - lightbox.clientWidth) / 2);
    const maxY = Math.max(0, (lightboxImg.offsetHeight * zoomScale - lightbox.clientHeight) / 2);
    zoomX = Math.min(maxX, Math.max(-maxX, zoomX));
    zoomY = Math.min(maxY, Math.max(-maxY, zoomY));
}

function renderZoom() {
    lightbox.classList.toggle("zoomed", zoomScale > 1);
    lightboxImg.style.transform = zoomScale === 1 ? "" : "translate(" + zoomX + "px," + zoomY + "px) scale(" + zoomScale + ")";
}

function resetZoom() {
    zoomScale = 1;
    zoomX = 0;
    zoomY = 0;
    renderZoom();
}

// Zoom so the point (cx, cy) in the viewport stays under the user's fingers/cursor.
function zoomTo(newScale, cx, cy) {
    newScale = Math.min(MAX_ZOOM, Math.max(1, newScale));
    const px = cx - lightbox.clientWidth / 2;
    const py = cy - lightbox.clientHeight / 2;
    const ratio = newScale / zoomScale;
    zoomX = px - (px - zoomX) * ratio;
    zoomY = py - (py - zoomY) * ratio;
    zoomScale = newScale;
    clampZoomPan();
    renderZoom();
}

function toggleZoom(cx, cy) {
    if (zoomScale > 1) resetZoom();
    else zoomTo(DOUBLE_TAP_ZOOM, cx, cy);
}

lightbox.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomTo(zoomScale * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
}, { passive: false });

lightboxImg.addEventListener("dblclick", (e) => toggleZoom(e.clientX, e.clientY));

let mouseDrag = null;
lightboxImg.addEventListener("mousedown", (e) => {
    if (zoomScale === 1) return;
    e.preventDefault();
    mouseDrag = { x: e.clientX - zoomX, y: e.clientY - zoomY };
});
window.addEventListener("mousemove", (e) => {
    if (!mouseDrag) return;
    zoomX = e.clientX - mouseDrag.x;
    zoomY = e.clientY - mouseDrag.y;
    clampZoomPan();
    renderZoom();
});
window.addEventListener("mouseup", () => { mouseDrag = null; });

let swipeStart = null;
let panStart = null;
let pinchStart = null;
let lastTap = { time: 0, x: 0, y: 0 };
const touchDistance = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

lightbox.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
        swipeStart = null;
        panStart = null;
        pinchStart = { dist: touchDistance(e.touches), scale: zoomScale };
    } else if (e.touches.length === 1) {
        const t = e.touches[0];
        if (zoomScale > 1) panStart = { x: t.clientX - zoomX, y: t.clientY - zoomY };
        else swipeStart = { x: t.clientX, y: t.clientY };
    }
}, { passive: true });

lightbox.addEventListener("touchmove", (e) => {
    if (pinchStart && e.touches.length === 2) {
        e.preventDefault();
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        zoomTo(pinchStart.scale * touchDistance(e.touches) / pinchStart.dist, cx, cy);
    } else if (panStart && e.touches.length === 1) {
        e.preventDefault();
        zoomX = e.touches[0].clientX - panStart.x;
        zoomY = e.touches[0].clientY - panStart.y;
        clampZoomPan();
        renderZoom();
    }
}, { passive: false });

lightbox.addEventListener("touchend", (e) => {
    if (e.touches.length > 0) {
        // One finger lifted after a pinch: continue panning with the remaining finger.
        pinchStart = null;
        if (e.touches.length === 1 && zoomScale > 1) {
            panStart = { x: e.touches[0].clientX - zoomX, y: e.touches[0].clientY - zoomY };
        }
        return;
    }
    pinchStart = null;
    panStart = null;
    const t = e.changedTouches[0];
    const now = Date.now();
    if (e.target === lightboxImg && now - lastTap.time < 300 && Math.hypot(t.clientX - lastTap.x, t.clientY - lastTap.y) < 30) {
        lastTap.time = 0;
        swipeStart = null;
        toggleZoom(t.clientX, t.clientY);
        return;
    }
    lastTap = { time: now, x: t.clientX, y: t.clientY };
    if (!swipeStart || zoomScale > 1) { swipeStart = null; return; }
    const dx = t.clientX - swipeStart.x;
    const dy = t.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) showNext(); else showPrev();
}, { passive: true });
document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showPrev();
    if (e.key === "ArrowRight") showNext();
});
