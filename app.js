document.addEventListener("DOMContentLoaded", () => {
  const wordsScreen = document.getElementById("words-screen");
  const rewardScreen = document.getElementById("reward-screen");

  const wordText = document.getElementById("wordText");
  const overlays = document.getElementById("overlays");

  const fareedVideo = document.getElementById("fareedVideo");
  const fareedReward = document.getElementById("fareedReward");
  const clapAudio = document.getElementById("clapAudio");
  const starsEl = document.getElementById("stars");

  // قائمة الكلمات (نص واحد متصل)
  const words = ["عصا", "نار", "مرعى", "دار", "سلوى"];
  let currentWordIndex = 0;

  // تشغيل المقدمة: فيديو + صوت
  function playIntro() {
    try { fareedVideo.play(); } catch {}
    const audio = new Audio("https://raw.githubusercontent.com/rubyahmadgh-creator/free/main/Aasercel.mp3");
    audio.addEventListener("ended", () => {
      try {
        fareedVideo.pause();
        fareedVideo.currentTime = 0;
      } catch {}
    });
    audio.play().catch(() => {});
  }

  // إظهار كلمة كنص واحد متصل
  function showWord(word) {
    overlays.innerHTML = "";           // تنظيف أي تراكبات سابقة
    wordText.textContent = word;       // نص واحد، لا نُقسّمه
  }

  // الحصول على مستطيل كل حرف باستخدام Range دون تفكيك النص
  function getCharRects(node) {
    const text = node.textContent;
    const rects = [];
    for (let i = 0; i < text.length; i++) {
      const range = document.createRange();
      range.setStart(node.firstChild || node, i);
      range.setEnd(node.firstChild || node, i + 1);
      const rect = range.getBoundingClientRect();
      rects.push({ i, rect, ch: text[i] });
      range.detach();
    }
    return rects;
  }

  // تحويل إحداثيات نافذة إلى داخل كلمة (نسبيًا)
  function toLocalRect(globalRect, container) {
    const c = container.getBoundingClientRect();
    return {
      left: globalRect.left - c.left,
      top: globalRect.top - c.top,
      width: globalRect.width,
      height: globalRect.height
    };
  }

  // إضافة تراكب حرف أحمر في نفس المكان
  function addLetterOverlay(charRectLocal, char) {
    const o = document.createElement("div");
    o.className = "overlay-letter";
    o.textContent = char;
    o.style.left = `${charRectLocal.left}px`;
    o.style.top = `${charRectLocal.top}px`;
    o.style.width = `${charRectLocal.width}px`;
    o.style.height = `${charRectLocal.height}px`;
    // ضبط قياس الحرف وفق المستطيل (تقريب بسيط)
    const scaleX = charRectLocal.width / measureCharWidth(char);
    const scaleY = charRectLocal.height / measureLineHeight();
    o.style.transform = `scale(${Math.max(0.95, scaleX)}, ${Math.max(0.95, scaleY)})`;
    overlays.appendChild(o);
  }

  // إضافة دائرة حول الحرف
  function addCircleOverlay(charRectLocal) {
    const c = document.createElement("div");
    c.className = "overlay-circle";
    const padding = 6;
    c.style.left = `${charRectLocal.left - padding}px`;
    c.style.top = `${charRectLocal.top - padding}px`;
    c.style.width = `${charRectLocal.width + padding * 2}px`;
    c.style.height = `${charRectLocal.height + padding * 2}px`;
    overlays.appendChild(c);
  }

  // قياسات تقريبية للحرف والخط الحالي (لتحسين مطابقة التراكب)
  function measureCharWidth(char) {
    const m = document.createElement("span");
    m.style.visibility = "hidden";
    m.style.position = "absolute";
    m.style.fontFamily = getComputedStyle(wordText).fontFamily;
    m.style.fontSize = getComputedStyle(wordText).fontSize;
    m.textContent = char;
    document.body.appendChild(m);
    const w = m.getBoundingClientRect().width;
    m.remove();
    return w || 1;
  }

  function measureLineHeight() {
    const m = document.createElement("span");
    m.style.visibility = "hidden";
    m.style.position = "absolute";
    m.style.fontFamily = getComputedStyle(wordText).fontFamily;
    m.style.fontSize = getComputedStyle(wordText).fontSize;
    m.textContent = "آ"; // حرف طويل للقياس
    document.body.appendChild(m);
    const h = m.getBoundingClientRect().height;
    m.remove();
    return h || 1;
  }

  // التعامل مع نقر المستخدم على الكلمة
  wordText.addEventListener("click", (evt) => {
    const rects = getCharRects(wordText);
    const clickX = evt.clientX;
    const clickY = evt.clientY;

    // العثور على الحرف الذي نُقر عليه
    const hit = rects.find(({ rect }) =>
      clickX >= rect.left && clickX <= rect.right &&
      clickY >= rect.top && clickY <= rect.bottom
    );

    if (!hit) return;

    const targetChar = hit.ch;
    const local = toLocalRect(hit.rect, wordText);

    if (targetChar === "ا" || targetChar === "ى") {
      // تلوين الحرف + دائرة
      addLetterOverlay(local, targetChar);
      addCircleOverlay(local);

      // هل بقي أي "ا" أو "ى" غير مُلوّن؟ نتحقق عبر مقارنة عدد التراكبات
      const remainingTargets = [...wordText.textContent].filter(ch => ch === "ا" || ch === "ى").length;
      const paintedTargets = overlays.querySelectorAll(".overlay-letter").length;
      if (paintedTargets >= remainingTargets) {
        // الانتقال للكلمة التالية
        currentWordIndex++;
        if (currentWordIndex < words.length) {
          setTimeout(() => showWord(words[currentWordIndex]), 800);
        } else {
          setTimeout(showReward, 800);
        }
      }
    } else {
      // وميض أحمر + اهتزاز على الكلمة كاملة
      wordText.classList.add("wrong");
      setTimeout(() => wordText.classList.remove("wrong"), 500);
    }
  });

  // شاشة التحفيز
  function showReward() {
    wordsScreen.hidden = true;
    rewardScreen.hidden = false;
    try { fareedReward.play(); } catch {}
    try { clapAudio.play(); } catch {}
    // نجوم
    for (let i = 0; i < 40; i++) {
      const star = document.createElement("div");
      star.className = "star";
      star.style.left = Math.random() * 100 + "%";
      star.style.top = "-24px";
      document.body.appendChild(star);
      setTimeout(() => star.remove(), 3000);
    }
  }

  // بدء اللعبة مباشرة
  playIntro();
  showWord(words[currentWordIndex]);
});
