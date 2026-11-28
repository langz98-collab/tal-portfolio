/*
  העכבר של האתר: עיגול לבן במקום החץ הרגיל.
  כשהוא מגיע למשהו לחיץ (קישור, כפתור, לשונית, החץ לפרויקט הבא), הוא נצבע בירוק באנימציה.
  העיגול במצב "exclusion": על רקע שחור הוא לבן, ועל משהו ירוק הוא נהיה שחור.
  פועל רק במחשב עם עכבר (לא בטלפון).
  ניווט במקלדת: ימינה ושמאלה ו-Tab עוברים בין הכפתורים (והעיגול איתם), למעלה ולמטה גוללים (למטה).
*/
const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (hasMouse) {
  const cursor = document.createElement("div");
  cursor.className = "cursor";
  document.body.appendChild(cursor);
  document.documentElement.classList.add("has-custom-cursor");

  // מה נחשב לחיץ
  const clickableSelector = "a[href], button, .project-next__arrow, .project-next-label, .hed-voice canvas";

  // העיגול זז עם העכבר
  window.addEventListener("mousemove", (event) => {
    cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
    cursor.classList.add("is-shown");

    const target = event.target.closest(clickableSelector);
    cursor.classList.toggle("is-on-clickable", Boolean(target));
  });

  // כשהעכבר יוצא מהחלון, העיגול נעלם
  document.addEventListener("mouseleave", () => cursor.classList.remove("is-shown"));

  /*
    ניווט במקלדת (Tab והחיצים):
    החיצים ימינה ושמאלה (וגם Tab) עוברים מכפתור לכפתור, לפי הסדר בעמוד. העיגול של העכבר "קופץ" אל הכפתור,
    (למעלה ולמטה גוללים, ואם אין מה לגלול, גם הם עוברים בין הכפתורים)
    והכפתור נראה בדיוק כמו במצב hover (ב-CSS: is-key-hover). Enter לוחץ עליו.
    כשמזיזים שוב את העכבר, חוזרים למצב הרגיל.
  */
  const focusableSelector = 'a[href], button, [tabindex]:not([tabindex="-1"])';
  let keyHovered = null;

  // הכפתורים שאפשר לעבור ביניהם עכשיו: רק מה שמוצג במסך (לא מוסתר)
  function focusables() {
    // במצב OVERVIEW: רק FULL VIEW והחומרים, לפי הסדר שלהם (המספרים)
    const overview = document.querySelector(".is-overview");
    const scope = overview
      ? [...overview.querySelectorAll(".full-view"), ...overview.querySelectorAll(".birdseye__item")]
      : [...document.querySelectorAll(focusableSelector)];
    return scope.filter((element) =>
      !element.disabled &&
      !element.closest('[aria-hidden="true"]') &&
      element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && // לא מוסתר ולא שקוף
      element.getClientRects().length > 0);
  }

  // העיגול עובר לאמצע הכפתור, והכפתור במצב hover
  function showKeyHover(element) {
    clearKeyHover();
    keyHovered = element;
    element.classList.add("is-key-hover");
    ["pointerenter", "mouseenter"].forEach((type) => element.dispatchEvent(new Event(type))); // ל-hover שבסקריפטים
    const box = element.getBoundingClientRect();
    cursor.style.transform = `translate(${box.left + box.width / 2}px, ${box.top + box.height / 2}px)`;
    cursor.classList.add("is-shown", "is-on-clickable");
  }

  function clearKeyHover() {
    if (!keyHovered) return;
    keyHovered.classList.remove("is-key-hover");
    ["pointerleave", "mouseleave"].forEach((type) => keyHovered.dispatchEvent(new Event(type)));
    keyHovered = null;
  }

  /*
    החיצים למעלה ולמטה גוללים את הצד של המסך שבו נמצאים עכשיו (איפה שהעיגול):
    בצד השמאלי את העמודה השמאלית, ובצד הימני את הימנית. אם אין שם עמודה שנגללת, את כל העמוד.
  */
  function scrollableAt(x) {
    const y = window.innerHeight / 2;
    for (const element of document.elementsFromPoint(x, y)) {
      for (let node = element; node && node !== document.documentElement; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) return node;
      }
    }
    return document.scrollingElement;
  }

  document.addEventListener("keydown", (event) => {
    const moves = { ArrowRight: 1, ArrowLeft: -1 };
    const scrolls = { ArrowDown: 1, ArrowUp: -1 };
    if (event.key === "Tab" || event.key in moves || event.key in scrolls) document.documentElement.classList.add("is-keyboard");
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    /*
      למעלה ולמטה: אם בצד שבו נמצאים יש משהו שנגלל, גוללים אותו.
      אם אין (כמו בעמוד הבית), או במצב OVERVIEW: עוברים לכפתור הבא או הקודם, כמו ימינה ושמאלה.
    */
    if (event.key in scrolls) {
      event.preventDefault();
      if (!document.querySelector(".is-overview")) {
        const box = (keyHovered || document.activeElement || document.body).getBoundingClientRect();
        const x = box.width ? box.left + box.width / 2 : window.innerWidth / 4;
        const area = scrollableAt(Math.min(Math.max(x, 1), window.innerWidth - 1));
        if (area.scrollHeight > area.clientHeight + 1) {
          area.scrollBy({ top: scrolls[event.key] * window.innerHeight * 0.4, behavior: "smooth" });
          return;
        }
      }
      moveFocus(scrolls[event.key]);
      return;
    }

    // ימינה ושמאלה: מעבר מכפתור לכפתור
    if (!(event.key in moves)) return;
    event.preventDefault();
    moveFocus(moves[event.key]);
  });

  // מעבר לכפתור הבא (1) או הקודם (-1), לפי הסדר בעמוד. אחרי האחרון חוזרים לראשון
  function moveFocus(step) {
    const list = focusables();
    if (!list.length) return;
    const index = list.indexOf(document.activeElement);
    const next = index === -1 ? (step > 0 ? 0 : list.length - 1) : (index + step + list.length) % list.length;
    list[next].focus();
  }

  // אחרי גלילה, העיגול נשאר על הכפתור (אם הוא זז)
  document.addEventListener("scroll", () => {
    if (!keyHovered) return;
    const box = keyHovered.getBoundingClientRect();
    cursor.style.transform = `translate(${box.left + box.width / 2}px, ${box.top + box.height / 2}px)`;
  }, { capture: true, passive: true });

  // כל פעם שכפתור מקבל פוקוס מהמקלדת: העיגול עובר אליו
  document.addEventListener("focusin", (event) => {
    if (!document.documentElement.classList.contains("is-keyboard")) return;
    if (event.target.matches(focusableSelector)) showKeyHover(event.target);
  });
  document.addEventListener("focusout", () => setTimeout(() => {
    if (!document.activeElement || document.activeElement === document.body) clearKeyHover();
  }));

  // העכבר זז: חוזרים למצב הרגיל
  window.addEventListener("mousemove", () => {
    if (!document.documentElement.classList.contains("is-keyboard")) return;
    document.documentElement.classList.remove("is-keyboard");
    clearKeyHover();
  });
}
