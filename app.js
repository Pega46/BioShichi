let questions = [];
let currentQuestionIndex = 0;
let correctCount = 0;
let wrongCount = 0;
let answered = false;

const currentQuestionEl = document.getElementById("current-question");
const totalQuestionsEl = document.getElementById("total-questions");
const correctCountEl = document.getElementById("correct-count");
const wrongCountEl = document.getElementById("wrong-count");
const topicEl = document.getElementById("topic");
const questionNumberEl = document.getElementById("question-number");
const questionTextEl = document.getElementById("question-text");
const answerInputEl = document.getElementById("answer-input");
const checkButtonEl = document.getElementById("check-button");
const nextButtonEl = document.getElementById("next-button");
const feedbackEl = document.getElementById("feedback");
const questionCardEl = document.getElementById("question-card");
const finalScreenEl = document.getElementById("final-screen");
const finalCorrectEl = document.getElementById("final-correct");
const finalWrongEl = document.getElementById("final-wrong");
const finalPercentEl = document.getElementById("final-percent");
const finalMessageEl = document.getElementById("final-message");
const restartButtonEl = document.getElementById("restart-button");

async function loadQuestions() {
  try {
    const response = await fetch("questions.json");

    if (!response.ok) {
      throw new Error("No se pudo cargar questions.json");
    }

    questions = await response.json();
    totalQuestionsEl.textContent = questions.length;
    showQuestion();
  } catch (error) {
    questionTextEl.textContent = "No se pudieron cargar las preguntas.";
    feedbackEl.textContent = "Revisa que questions.json exista y tenga un JSON válido.";
    feedbackEl.className = "feedback wrong";
    feedbackEl.classList.remove("hidden");
    checkButtonEl.disabled = true;
    answerInputEl.disabled = true;
  }
}

function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,;:()'"`´]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isAnswerCorrect(userAnswer, question) {
  const normalizedUser = normalizeText(userAnswer);

  if (!normalizedUser) {
    return false;
  }

  const validAnswers = [
    question.respuesta,
    ...(question.alternativas_validas || [])
  ].map(normalizeText);

  if (validAnswers.includes(normalizedUser)) {
    return true;
  }

  return validAnswers.some((answer) => {
    return answer.length > 4 &&
      normalizedUser.length > 4 &&
      (normalizedUser.includes(answer) || answer.includes(normalizedUser));
  });
}

function showQuestion() {
  const question = questions[currentQuestionIndex];

  answered = false;
  currentQuestionEl.textContent = currentQuestionIndex + 1;
  correctCountEl.textContent = correctCount;
  wrongCountEl.textContent = wrongCount;
  topicEl.textContent = question.tema;
  questionNumberEl.textContent = `Pregunta ${question.id}`;
  questionTextEl.textContent = question.pregunta;
  answerInputEl.value = "";
  answerInputEl.disabled = false;
  checkButtonEl.disabled = false;
  nextButtonEl.classList.add("hidden");
  feedbackEl.className = "feedback hidden";
  feedbackEl.textContent = "";
  answerInputEl.focus();
}

function checkAnswer() {
  if (answered) {
    return;
  }

  const question = questions[currentQuestionIndex];
  const userAnswer = answerInputEl.value;
  const correct = isAnswerCorrect(userAnswer, question);

  answered = true;
  answerInputEl.disabled = true;
  checkButtonEl.disabled = true;
  nextButtonEl.classList.remove("hidden");
  feedbackEl.classList.remove("hidden");

  if (correct) {
    correctCount += 1;
    feedbackEl.className = "feedback correct";
    feedbackEl.textContent = "Correcto";
  } else {
    wrongCount += 1;
    feedbackEl.className = "feedback wrong";
    feedbackEl.innerHTML = `Incorrecto <span>Respuesta correcta: ${question.respuesta}</span>`;
  }

  correctCountEl.textContent = correctCount;
  wrongCountEl.textContent = wrongCount;
  nextButtonEl.focus();
}

function goToNextQuestion() {
  if (currentQuestionIndex < questions.length - 1) {
    currentQuestionIndex += 1;
    showQuestion();
    return;
  }

  showFinalScreen();
}

function showFinalScreen() {
  const total = questions.length;
  const percent = Math.round((correctCount / total) * 100);

  questionCardEl.classList.add("hidden");
  finalScreenEl.classList.remove("hidden");
  currentQuestionEl.textContent = total;
  correctCountEl.textContent = correctCount;
  wrongCountEl.textContent = wrongCount;
  finalCorrectEl.textContent = correctCount;
  finalWrongEl.textContent = wrongCount;
  finalPercentEl.textContent = `${percent}%`;
  finalMessageEl.textContent = getFinalMessage(percent);
}

function getFinalMessage(percent) {
  if (percent >= 90) {
    return "Excelente dominio del vocabulario. Estás muy bien preparado.";
  }

  if (percent >= 70) {
    return "Buen resultado. Repasa los términos donde fallaste para asegurar el examen.";
  }

  if (percent >= 50) {
    return "Resultado intermedio. Necesitas reforzar conceptos clave antes del examen.";
  }

  return "Debes repasar con calma. Vuelve a estudiar el glosario y repite el test.";
}

function restartTest() {
  currentQuestionIndex = 0;
  correctCount = 0;
  wrongCount = 0;
  answered = false;
  questionCardEl.classList.remove("hidden");
  finalScreenEl.classList.add("hidden");
  showQuestion();
}

checkButtonEl.addEventListener("click", checkAnswer);
nextButtonEl.addEventListener("click", goToNextQuestion);
restartButtonEl.addEventListener("click", restartTest);
answerInputEl.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !answered) {
    checkAnswer();
  }
});

loadQuestions();
