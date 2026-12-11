(() => {
  const slots = document.querySelectorAll("[data-ad-slot]");
  const approvedAds = window.APPROVED_ADS || [];

  for (const slot of slots) {
    const ad = approvedAds.find((candidate) =>
      candidate.approved === true && candidate.slot === slot.dataset.adSlot &&
      typeof candidate.image === "string" && candidate.image.startsWith("assets/ads/")
    );
    if (!ad) continue;

    const link = document.createElement("a");
    link.className = "approved-ad";
    link.href = ad.href && ad.href.startsWith("/") ? ad.href : "#";
    link.setAttribute("aria-label", ad.alt || "Sponsored content");
    const image = document.createElement("img");
    image.src = ad.image;
    image.alt = ad.alt || "";
    link.append(image);
    slot.append(link);
  }
})();
