/* ============================================================
   فرقة — قسم الكورسات
   الملفات على Google Drive، والموقع هو الواجهة.

   لإضافة كورس: ضيف عنصر جوه المصفوفة اللي تحت.
     title   : اسم الكورس
     desc    : وصف قصير
     level   : المستوى (اختياري) — مثال: "مبتدئ"
     folder  : لينك فولدر Drive (اختياري)
     files   : [{ title: "اسم الحلقة", id: "GOOGLE_DRIVE_FILE_ID" }]

   مهم: كل ملف أو فولدر على Drive لازم يكون مشارك
   "أي حد عنده اللينك" (Anyone with the link) وإلا مش هيفتح للزوار.
   ============================================================ */

window.FERQA_COURSES = window.FERQA_COURSES || [
  // مثال — شيل علامات التعليق واملأ البيانات الحقيقية:
  // {
  //   title: "أساسيات قواعد البيانات",
  //   desc: "من الصفر لحد الـ Normalization، بأمثلة وتمارين.",
  //   level: "مبتدئ",
  //   folder: "https://drive.google.com/drive/folders/REPLACE_FOLDER_ID",
  //   files: [
  //     { title: "الحلقة 1 — مقدمة", id: "REPLACE_FILE_ID" },
  //     { title: "الحلقة 2 — الجداول", id: "REPLACE_FILE_ID" }
  //   ]
  // }
];

(function () {
  "use strict";

  var grid = document.getElementById("courses-grid");
  if (!grid) return;

  var courses = (window.FERQA_COURSES || []).filter(function (c) {
    return c && c.title;
  });

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function driveFolder(url) {
    return url || "";
  }

  /* ---------- قايمة الكورسات ---------- */

  function courseCard(course) {
    var card = el("div", "card course-card");

    var head = el("div", "course-head");
    head.appendChild(el("h3", null, course.title));
    if (course.level) head.appendChild(el("span", "course-level", course.level));
    card.appendChild(head);

    if (course.desc) card.appendChild(el("p", null, course.desc));

    var files = Array.isArray(course.files) ? course.files : [];
    var count = files.length || course.lessons || 0;
    if (count) {
      var meta = el("div", "course-meta");
      meta.appendChild(el("span", "course-badge", count + " حلقة"));
      card.appendChild(meta);
    }

    var actions = el("div", "course-actions");

    if (files.length) {
      var openBtn = el("button", "btn btn-primary btn-sm", "شوف الحلقات");
      openBtn.type = "button";
      openBtn.addEventListener("click", function () {
        openPlayer(course);
      });
      actions.appendChild(openBtn);
    }

    if (course.folder) {
      var folderLink = el("a", files.length ? "btn btn-ghost btn-sm" : "btn btn-primary btn-sm", "افتح على Drive");
      folderLink.href = driveFolder(course.folder);
      folderLink.target = "_blank";
      folderLink.rel = "noopener";
      actions.appendChild(folderLink);
    }

    if (actions.childNodes.length) card.appendChild(actions);
    return card;
  }

  function emptyState() {
    var card = el("div", "card course-card course-card-empty");
    card.appendChild(el("h3", null, "أول كورس بيتجهّز"));
    card.appendChild(
      el("p", null, "بنحضّر أول كورس ومواده، وهينزل هنا أول ما يخلص — الملفات هتكون على Google Drive والتصفح من هنا.")
    );
    return card;
  }

  /* ---------- نافذة الحلقات ---------- */

  var dialog, dlgTitle, dlgList, dlgFrame, dlgOpen, dlgFrameBox, lastFocus;

  function ensureDialog() {
    if (dialog) return;
    dialog = document.getElementById("course-dialog");
    dlgTitle = document.getElementById("course-dialog-title");
    dlgList = document.getElementById("course-dialog-list");
    dlgFrame = document.getElementById("course-dialog-frame");
    dlgFrameBox = document.getElementById("course-dialog-framebox");
    dlgOpen = document.getElementById("course-dialog-open");

    document.getElementById("course-dialog-close").addEventListener("click", closePlayer);
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) closePlayer();
    });
    dialog.addEventListener("close", function () {
      dlgFrame.removeAttribute("src");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
  }

  function previewUrl(id) {
    return "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/preview";
  }
  function viewUrl(id) {
    return "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/view";
  }

  function playFile(file) {
    if (!file || !file.id) return;
    dlgFrame.src = previewUrl(file.id);
    dlgFrameBox.hidden = false;
    dlgOpen.href = viewUrl(file.id);
    dlgOpen.hidden = false;
    var active = dlgList.querySelector(".is-active");
    if (active) active.classList.remove("is-active");
    var btn = dlgList.querySelector('[data-file-id="' + file.id + '"]');
    if (btn) btn.classList.add("is-active");
  }

  function openPlayer(course) {
    ensureDialog();
    lastFocus = document.activeElement;
    dlgTitle.textContent = course.title;
    dlgList.textContent = "";
    dlgFrame.removeAttribute("src");
    dlgFrameBox.hidden = true;
    dlgOpen.hidden = true;

    (course.files || []).forEach(function (file, i) {
      var btn = el("button", "lesson-btn");
      btn.type = "button";
      btn.setAttribute("data-file-id", file.id || "");
      btn.appendChild(el("span", "lesson-num", String(i + 1)));
      btn.appendChild(el("span", "lesson-title", file.title || "حلقة " + (i + 1)));
      btn.addEventListener("click", function () {
        playFile(file);
      });
      dlgList.appendChild(btn);
    });

    if ((course.files || []).length) {
      var hint = el("p", "lesson-hint", "اختار حلقة من القايمة عشان تبدأ تشغيلها — مفيش أي فيديو بيتحمّل قبل كده.");
      dlgList.parentNode.insertBefore(hint, dlgList);
    }

    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function closePlayer() {
    if (!dialog) return;
    if (dialog.close) dialog.close();
    else dialog.removeAttribute("open");
  }

  /* ---------- الرسم ---------- */

  if (courses.length) {
    courses.forEach(function (c) {
      grid.appendChild(courseCard(c));
    });
  } else {
    grid.appendChild(emptyState());
  }
})();
