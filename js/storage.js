(function () {
  const STORAGE_KEY = "uzbekQuizPlatform.tests.v1";
  const RESULT_KEY = "uzbekQuizPlatform.lastResult.v1";
  const USERS_KEY = "uzbekQuizPlatform.users.v1";
  const SESSION_KEY = "uzbekQuizPlatform.currentUser.v1";

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function readTests() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = clone(window.QuizPlatform.defaultTests || []);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function writeTests(tests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tests));
  }

  function getTests() {
    return readTests();
  }

  function getTestById(id) {
    return readTests().find((test) => test.id === id) || null;
  }

  function saveNewTest(test) {
    const tests = readTests();
    tests.push(test);
    writeTests(tests);
    return test;
  }

  function updateTest(id, updater) {
    const tests = readTests();
    const index = tests.findIndex((test) => test.id === id);
    if (index === -1) return null;
    const next = typeof updater === "function" ? updater(clone(tests[index])) : { ...tests[index], ...updater };
    tests[index] = next;
    writeTests(tests);
    return next;
  }

  function deleteTest(id) {
    const tests = readTests().filter((test) => test.id !== id);
    writeTests(tests);
  }

  function saveLastResult(result) {
    sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
  }

  function getLastResult() {
    try {
      return JSON.parse(sessionStorage.getItem(RESULT_KEY) || "null");
    } catch (error) {
      return null;
    }
  }

  function readUsers() {
    try {
      const parsed = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function writeUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function normalizeNickname(nickname) {
    return String(nickname || "").trim().toLowerCase();
  }

  function getUsers() {
    return readUsers();
  }

  function registerUser({ fullName, nickname, password }) {
    const users = readUsers();
    const normalizedNickname = normalizeNickname(nickname);
    if (users.some((user) => user.nickname === normalizedNickname)) {
      return { ok: false, message: "Bu nickname bilan foydalanuvchi allaqachon ro‘yxatdan o‘tgan." };
    }

    const user = {
      id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      fullName: String(fullName || "").trim(),
      nickname: normalizedNickname,
      password,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    writeUsers(users);
    return { ok: true, user };
  }

  function loginUser({ nickname, password }) {
    const normalizedNickname = normalizeNickname(nickname);
    const user = readUsers().find((item) => item.nickname === normalizedNickname && item.password === password);
    if (!user) {
      sessionStorage.removeItem(SESSION_KEY);
      return { ok: false, message: "Nickname yoki parol noto‘g‘ri. Qayta urinib ko‘ring." };
    }

    const sessionUser = {
      id: user.id,
      fullName: user.fullName,
      nickname: user.nickname
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return { ok: true, user: sessionUser };
  }

  function logoutUser() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function getCurrentUser() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    } catch (error) {
      return null;
    }
  }

  window.QuizPlatform.storage = {
    getTests,
    getTestById,
    saveNewTest,
    updateTest,
    deleteTest,
    saveLastResult,
    getLastResult,
    getUsers,
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
  };
})();
