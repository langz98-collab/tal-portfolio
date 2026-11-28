/*
  הופעת התוכן (בעמודים HED ARTZI, VIEW, ILLUSTRATIONS ו-About & Contact),
  כמו בעמודי הפרויקטים WIKIPEDIA>FOOTBALL ו-DAROM (שם זה ב-project-page.js):
  כל אלמנט תוכן (לא הבר העליון) עולה קצת מלמטה ומופיע בפייד כשהוא נכנס למסך.
  אלמנטים שנכנסים יחד מופיעים אחד אחרי השני. (ה-CSS: .reveal ו-.is-visible)
*/
(function () {
  const revealItems = document.querySelectorAll(`
    .project-headline, .project-text p, .event-about__text > *, .about-contact,
    .work-caption, .work-crop, .work-collage, .event-media, .view-media, .view-diagram, .view-phones,
    .hed-voice, .gallery-item > img, .gallery-row, .gallery-item .mini-gallery`);
  const revealStep = 0.12; // כמה שניות בין אלמנט לאלמנט

  const revealObserver = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
      entry.target.style.setProperty("--reveal-delay", index * revealStep + "s");
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target); // מופיע פעם אחת
    });
  });

  revealItems.forEach((item) => item.classList.add("reveal"));

  // מגיעים מעמוד הבית: מתחילים קצת אחרי שהמעבר התחיל (כמו בעמודי הפרויקטים)
  const entering = document.documentElement.classList.contains("is-entering");
  setTimeout(() => revealItems.forEach((item) => revealObserver.observe(item)), entering ? 250 : 0);
})();
