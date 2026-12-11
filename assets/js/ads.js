(() => {
  const slots = document.querySelectorAll("[data-ad-slot]");
  const approvedAds = window.APPROVED_ADS || [];
  const isLocalLink = (href) => {
    try {
      return new URL(href, location.href).origin === location.origin;
    } catch {
      return false;
    }
  };

  for (const slot of slots) {
    const ad = approvedAds.find((candidate) =>
      candidate.approved === true && candidate.slot === slot.dataset.adSlot &&
      typeof candidate.image === "string" &&
      /^assets\/ads\/[\w.-]+\.(?:png|jpe?g|webp|gif|svg)$/i.test(candidate.image) &&
      typeof candidate.href === "string" &&
      isLocalLink(candidate.href)
    );
    if (!ad) continue;

    const link = document.createElement("a");
    link.className = "approved-ad";
    link.href = ad.href;
    link.setAttribute("aria-label", ad.alt || "Sponsored content");
    const image = document.createElement("img");
    image.src = ad.image;
    image.alt = ad.alt || "";
    link.append(image);
    slot.append(link);
  }
})();
