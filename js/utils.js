(function () {
  const optionLetters = ["A", "B", "C", "D"];
  let toastTimer = null;

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function normalizeSpaces(value) {
    return String(value ?? "").replace(/\s+/g, " ").trim();
  }

  function truncate(value, maxLength) {
    const text = normalizeSpaces(value);
    if (text.length <= maxLength) return text;
    return `${text.slice(0, maxLength - 1).trim()}…`;
  }

  function sourceLabel(sourceType) {
    if (sourceType === "word-upload") return "Word fayldan";
    if (sourceType === "ai-generated") return "AI yordamida";
    return "Namunaviy";
  }

  function sourceBadgeClass(sourceType) {
    if (sourceType === "word-upload") return "green";
    if (sourceType === "ai-generated") return "amber";
    return "";
  }

  function formatDate(value) {
    if (!value) return "Sana yo‘q";
    try {
      return new Intl.DateTimeFormat("uz-UZ", {
        year: "numeric",
        month: "long",
        day: "numeric"
      }).format(new Date(value));
    } catch (error) {
      return "Sana yo‘q";
    }
  }

  function shuffle(values) {
    const copy = [...values];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const nextIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
    }
    return copy;
  }

  function createQuestion(question, options, correctAnswer, explanation) {
    return {
      id: uid("savol"),
      question: normalizeSpaces(question),
      options: {
        A: normalizeSpaces(options.A),
        B: normalizeSpaces(options.B),
        C: normalizeSpaces(options.C),
        D: normalizeSpaces(options.D)
      },
      correctAnswer,
      explanation: normalizeSpaces(explanation || "To‘g‘ri javob berilgan ma’lumotga asoslangan.")
    };
  }

  function validateQuestions(questions) {
    if (!Array.isArray(questions) || questions.length === 0) {
      return "Kamida bitta savol bo‘lishi kerak.";
    }

    for (let index = 0; index < questions.length; index += 1) {
      const item = questions[index];
      if (!normalizeSpaces(item.question)) return `${index + 1}-savol matni bo‘sh qolgan.`;
      for (const letter of optionLetters) {
        if (!item.options || !normalizeSpaces(item.options[letter])) {
          return `${index + 1}-savolda ${letter} javobi bo‘sh qolgan.`;
        }
      }
      if (!optionLetters.includes(item.correctAnswer)) {
        return `${index + 1}-savolda to‘g‘ri javob tanlanmagan.`;
      }
    }

    return "";
  }

  function showToast(message, type) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast is-visible ${type === "error" ? "is-error" : ""} ${type === "success" ? "is-success" : ""}`;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.className = "toast";
      toast.textContent = "";
    }, 3200);
  }

  function icon(name) {
    const icons = {
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7Z"/></svg>',
      upload: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0 4 4m-4-4-4 4"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
      spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 10 9l-6 2 6 2 2 6 2-6 6-2-6-2-2-6Z"/><path d="m19 3-1 3-3 1 3 1 1 3 1-3 3-1-3-1-1-3Z"/></svg>',
      back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
      next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
      check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>',
      save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>',
      cancel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
      edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
      trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m-9 0 1 15h8l1-15"/></svg>',
      plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
      list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg>'
    };
    return icons[name] || "";
  }

  window.QuizPlatform.utils = {
    optionLetters,
    escapeHtml,
    uid,
    normalizeSpaces,
    truncate,
    sourceLabel,
    sourceBadgeClass,
    formatDate,
    shuffle,
    createQuestion,
    validateQuestions,
    showToast,
    icon
  };
})();
