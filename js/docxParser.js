(function () {
  const { normalizeSpaces, createQuestion, optionLetters } = window.QuizPlatform.utils;

  function fileExtension(fileName) {
    return String(fileName || "").split(".").pop().toLowerCase();
  }

  function readString(bytes) {
    return new TextDecoder("utf-8").decode(bytes);
  }

  function findEndOfCentralDirectory(view) {
    const min = Math.max(0, view.byteLength - 65558);
    for (let offset = view.byteLength - 22; offset >= min; offset -= 1) {
      if (view.getUint32(offset, true) === 0x06054b50) return offset;
    }
    return -1;
  }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Brauzer .docx faylni ochish uchun kerakli siqishni o‘qiy olmayapti.");
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function readZipEntry(arrayBuffer, wantedName) {
    const view = new DataView(arrayBuffer);
    const eocd = findEndOfCentralDirectory(view);
    if (eocd < 0) throw new Error(".docx fayl tuzilmasi topilmadi.");

    const entryCount = view.getUint16(eocd + 10, true);
    const centralDirectoryOffset = view.getUint32(eocd + 16, true);
    let pointer = centralDirectoryOffset;

    for (let index = 0; index < entryCount; index += 1) {
      if (view.getUint32(pointer, true) !== 0x02014b50) {
        throw new Error(".docx fayldagi katalogni o‘qib bo‘lmadi.");
      }

      const method = view.getUint16(pointer + 10, true);
      const compressedSize = view.getUint32(pointer + 20, true);
      const fileNameLength = view.getUint16(pointer + 28, true);
      const extraLength = view.getUint16(pointer + 30, true);
      const commentLength = view.getUint16(pointer + 32, true);
      const localHeaderOffset = view.getUint32(pointer + 42, true);
      const fileNameBytes = new Uint8Array(arrayBuffer, pointer + 46, fileNameLength);
      const fileName = readString(fileNameBytes);

      if (fileName === wantedName) {
        if (view.getUint32(localHeaderOffset, true) !== 0x04034b50) {
          throw new Error(".docx fayldagi hujjat bo‘limini o‘qib bo‘lmadi.");
        }
        const localNameLength = view.getUint16(localHeaderOffset + 26, true);
        const localExtraLength = view.getUint16(localHeaderOffset + 28, true);
        const dataStart = localHeaderOffset + 30 + localNameLength + localExtraLength;
        const compressed = new Uint8Array(arrayBuffer, dataStart, compressedSize);
        if (method === 0) return compressed;
        if (method === 8) return inflateRaw(compressed);
        throw new Error(".docx fayldagi siqish turi qo‘llab-quvvatlanmaydi.");
      }

      pointer += 46 + fileNameLength + extraLength + commentLength;
    }

    throw new Error(".docx ichidan Word matni topilmadi.");
  }

  function xmlToPlainText(xmlText) {
    const xml = new DOMParser().parseFromString(xmlText, "application/xml");
    const parserError = xml.getElementsByTagName("parsererror")[0];
    if (parserError) throw new Error("Word hujjatidagi matnni o‘qib bo‘lmadi.");

    const paragraphs = Array.from(xml.getElementsByTagName("*")).filter((node) => node.localName === "p");
    return paragraphs
      .map((paragraph) => {
        const pieces = [];
        Array.from(paragraph.getElementsByTagName("*")).forEach((node) => {
          if (node.localName === "t") pieces.push(node.textContent || "");
          if (node.localName === "tab") pieces.push(" ");
          if (node.localName === "br") pieces.push("\n");
        });
        return normalizeSpaces(pieces.join(""));
      })
      .filter(Boolean)
      .join("\n");
  }

  async function readDocxText(file) {
    const arrayBuffer = await file.arrayBuffer();
    const documentXml = await readZipEntry(arrayBuffer, "word/document.xml");
    return xmlToPlainText(readString(documentXml));
  }

  async function readLegacyDocText(file) {
    const buffer = await file.arrayBuffer();
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(buffer);
    return decoded
      .replace(/\u0000/g, " ")
      .replace(/[^\t\n\r -~À-žА-Яа-яЁёЎўҚқҒғҲҳ‘’`']/g, " ")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{2,}/g, "\n")
      .trim();
  }

  function parseCorrectAnswer(line) {
    const cleaned = normalizeSpaces(line).replace(/^[^\p{L}\p{N}]+/u, "");
    const match = cleaned.match(/^(?:correct answer|to['‘’`]?g['‘’`]?ri javob|javob)\s*[:\-–]\s*([A-D])/i);
    return match ? match[1].toUpperCase() : "";
  }

  function parseStructuredTestText(text, fallbackTopic) {
    const lines = String(text || "")
      .split(/\r?\n/)
      .map((line) => normalizeSpaces(line))
      .filter(Boolean);

    let topicName = fallbackTopic || "Yangi mavzu";
    const questions = [];
    let current = null;

    function pushCurrent() {
      if (!current) return;
      const hasAllOptions = optionLetters.every((letter) => normalizeSpaces(current.options[letter]));
      if (normalizeSpaces(current.question) && hasAllOptions && optionLetters.includes(current.correctAnswer)) {
        questions.push(
          createQuestion(
            current.question,
            current.options,
            current.correctAnswer,
            current.explanation || `To‘g‘ri javob: ${current.correctAnswer}.`
          )
        );
      }
    }

    for (const line of lines) {
      const topicMatch = line.match(/^(?:topic|mavzu|mavzu nomi)\s*:\s*(.+)$/i);
      if (topicMatch) {
        topicName = normalizeSpaces(topicMatch[1]);
        continue;
      }

      const questionMatch = line.match(/^\d+[\.)]\s*(.+)$/);
      if (questionMatch) {
        pushCurrent();
        current = {
          question: questionMatch[1],
          options: {},
          correctAnswer: "",
          explanation: ""
        };
        continue;
      }

      const optionMatch = line.match(/^([A-D])\s*[\).:-]\s*(.+)$/i);
      if (current && optionMatch) {
        current.options[optionMatch[1].toUpperCase()] = optionMatch[2];
        continue;
      }

      const correctAnswer = parseCorrectAnswer(line);
      if (current && correctAnswer) {
        current.correctAnswer = correctAnswer;
        continue;
      }

      const explanationMatch = line.match(/^(?:izoh|explanation)\s*:\s*(.+)$/i);
      if (current && explanationMatch) {
        current.explanation = explanationMatch[1];
        continue;
      }

      if (!current) {
        current = {
          question: line,
          options: {},
          correctAnswer: "",
          explanation: ""
        };
        continue;
      }

      if (current.correctAnswer) {
        pushCurrent();
        current = {
          question: line,
          options: {},
          correctAnswer: "",
          explanation: ""
        };
        continue;
      }

      if (current && Object.keys(current.options).length === 0) {
        current.question = `${current.question} ${line}`;
      }
    }

    pushCurrent();

    if (!questions.length) {
      throw new Error("Faylda to‘liq savollar topilmadi. Mavzu, 4 ta javob varianti va to‘g‘ri javobni tekshiring.");
    }

    return { topicName, questions };
  }

  async function parseWordFile(file) {
    const ext = fileExtension(file.name);
    if (!["doc", "docx"].includes(ext)) {
      throw new Error("Faqat .doc yoki .docx formatidagi faylni yuklang.");
    }

    const fallbackTopic = file.name.replace(/\.(docx?|DOCX?)$/, "").replace(/[-_]+/g, " ");
    const text = ext === "docx" ? await readDocxText(file) : await readLegacyDocText(file);
    if (!normalizeSpaces(text)) {
      throw new Error("Fayldan matn o‘qilmadi. Iltimos, matnli Word hujjat yuklang.");
    }
    return parseStructuredTestText(text, fallbackTopic);
  }

  window.QuizPlatform.wordParser = {
    parseWordFile,
    parseStructuredTestText
  };
})();
