(function () {
  const { normalizeSpaces, shuffle, truncate } = window.QuizPlatform.utils;
  const ENOUGH_MESSAGE = "Berilgan matn test yaratish uchun yetarli emas. Iltimos, batafsilroq matn kiriting.";

  const stopWords = new Set([
    "va",
    "yoki",
    "bilan",
    "uchun",
    "ham",
    "bu",
    "shu",
    "o‘sha",
    "ularning",
    "unda",
    "ular",
    "ning",
    "dan",
    "ga",
    "ni",
    "da",
    "ki",
    "esa",
    "deb",
    "bir",
    "the",
    "is"
  ]);

  const easyQuestionStarters = [
    "Quyidagi variantlardan qaysi biri to‘g‘ri?",
    "Qaysi javob mazmunga mos?",
    "Quyidagi ma’lumotlardan qaysi biri to‘g‘ri?",
    "To‘g‘ri fikrni tanlang.",
    "Multiple choice: eng mos javobni tanlang."
  ];

  function splitSentences(text) {
    return String(text || "")
      .replace(/\r/g, "\n")
      .split(/(?<=[.!?])\s+|\n+/)
      .map((sentence) => normalizeSpaces(sentence))
      .filter((sentence) => sentence.length >= 22 && sentence.split(/\s+/).length >= 4);
  }

  function cleanWord(word) {
    return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").toLowerCase();
  }

  function keyPhrase(sentence) {
    const words = sentence.split(/\s+/).map(cleanWord).filter(Boolean);
    const content = words.filter((word) => word.length > 3 && !stopWords.has(word));
    const picked = content.slice(0, 2);
    if (picked.length >= 2) return picked.join(" ");
    return words.slice(0, 2).join(" ");
  }

  function sentenceWithoutEnd(sentence) {
    return normalizeSpaces(sentence).replace(/[.!?]+$/, "");
  }

  function makeCloze(sentence, phrase) {
    const safePhrase = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safePhrase, "i");
    const compact = sentenceWithoutEnd(sentence);
    if (regex.test(compact)) return compact.replace(regex, "____");
    const words = compact.split(/\s+/);
    return `${words.slice(0, Math.max(1, Math.floor(words.length / 2))).join(" ")} ____ ${words.slice(Math.max(1, Math.floor(words.length / 2)) + 2).join(" ")}`;
  }

  function uniqueByText(values) {
    const seen = new Set();
    return values.filter((value) => {
      const key = normalizeSpaces(value).toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function buildOptions(correctText, distractors) {
    const values = uniqueByText([correctText, ...distractors]).slice(0, 4);
    if (values.length < 4) return null;
    const shuffled = shuffle(values);
    const letters = ["A", "B", "C", "D"];
    const options = {};
    let correctAnswer = "A";
    shuffled.forEach((value, index) => {
      options[letters[index]] = value;
      if (value === correctText) correctAnswer = letters[index];
    });
    return { options, correctAnswer };
  }

  function extractNumbers(sentence) {
    return Array.from(sentence.matchAll(/\b(?:\d{4}|\d+(?:[.,]\d+)?)\b/g)).map((match) => match[0]);
  }

  function numberQuestion(sentence, allSentences) {
    const numbers = extractNumbers(sentence);
    if (!numbers.length) return null;

    const correctText = numbers[0];
    const isYear = /^\d{4}$/.test(correctText);
    let distractors = uniqueByText(allSentences.flatMap(extractNumbers)).filter((number) => number !== correctText);

    if (distractors.length < 3 && isYear) {
      const year = Number(correctText);
      distractors = uniqueByText([...distractors, String(year - 1), String(year + 1), String(year - 2), String(year + 2)]).filter(
        (number) => number !== correctText
      );
    }

    if (distractors.length < 3 && !isYear) {
      const numeric = Number(correctText.replace(",", "."));
      if (Number.isFinite(numeric)) {
        distractors = uniqueByText([...distractors, String(numeric + 1), String(Math.max(0, numeric - 1)), String(numeric + 2)]).filter(
          (number) => number !== correctText
        );
      }
    }

    const optionSet = buildOptions(correctText, distractors);
    if (!optionSet) return null;

    return {
      question: isYear ? "Qaysi yil eslatilgan?" : "Qaysi son eslatilgan?",
      correctText,
      options: optionSet.options,
      correctAnswer: optionSet.correctAnswer,
      explanation: `Izoh: javob shu jumladagi ma’lumotga asoslanadi: “${truncate(sentenceWithoutEnd(sentence), 120)}”.`
    };
  }

  function templateQuestion(sentence, phrase, difficulty, index) {
    const compactSentence = sentenceWithoutEnd(sentence);
    const shortSentence = truncate(compactSentence, 130);

    if (difficulty === "Oson") {
      return {
        question: `Gapni to‘ldiring: “${makeCloze(compactSentence, phrase)}”.`,
        correctText: phrase,
        explanation: `Izoh: javob “${shortSentence}” jumlasidan olindi.`
      };
    }

    if (difficulty === "Qiyin") {
      return {
        question: "Qaysi xulosa eng mos?",
        correctText: truncate(compactSentence, 105),
        explanation: `Izoh: bu xulosa “${phrase}” mavzusidagi jumlaga mos keladi.`
      };
    }

    return {
      question: easyQuestionStarters[index % easyQuestionStarters.length],
      correctText: truncate(compactSentence, 105),
      explanation: `Izoh: to‘g‘ri javob ${index + 1}-jumladagi ma’lumot bilan mos.`
    };
  }

  function generateTest({ topicName, questionCount, difficulty, text }) {
    const cleaned = normalizeSpaces(text);
    const count = Math.max(1, Math.min(10, Number(questionCount) || 3));
    const sentences = uniqueByText(splitSentences(cleaned));

    if (cleaned.length < 160 || sentences.length < Math.max(3, count)) {
      return { error: ENOUGH_MESSAGE };
    }

    const phrases = uniqueByText(sentences.map(keyPhrase)).filter((phrase) => phrase.split(/\s+/).length >= 2);
    if (phrases.length < 3) return { error: ENOUGH_MESSAGE };

    const pickedSentences = sentences.slice(0, count);
    const questions = [];

    for (let index = 0; index < pickedSentences.length; index += 1) {
      const sentence = pickedSentences[index];
      const phrase = keyPhrase(sentence);
      const otherSentences = sentences.filter((item) => item !== sentence);
      const numberBased = index % 3 === 1 ? numberQuestion(sentence, sentences) : null;
      if (numberBased) {
        questions.push({
          id: window.QuizPlatform.utils.uid("ai-savol"),
          question: numberBased.question,
          options: numberBased.options,
          correctAnswer: numberBased.correctAnswer,
          explanation: numberBased.explanation
        });
        continue;
      }

      const template = templateQuestion(sentence, phrase, difficulty, index);
      const distractors =
        difficulty === "Oson"
          ? uniqueByText(otherSentences.map(keyPhrase)).filter((item) => item !== template.correctText)
          : uniqueByText(otherSentences.map((item) => truncate(sentenceWithoutEnd(item), 105))).filter((item) => item !== template.correctText);

      const optionSet = buildOptions(template.correctText, distractors);
      if (!optionSet) return { error: ENOUGH_MESSAGE };

      questions.push({
        id: window.QuizPlatform.utils.uid("ai-savol"),
        question: template.question,
        options: optionSet.options,
        correctAnswer: optionSet.correctAnswer,
        explanation: template.explanation
      });
    }

    return {
      topicName: normalizeSpaces(topicName) || "AI yordamida yaratilgan test",
      questions
    };
  }

  window.QuizPlatform.aiGenerator = {
    ENOUGH_MESSAGE,
    generateTest
  };
})();
