(() => {
  const questions = [
    { left: 8, operator: '×', right: 7, choices: [54, 56, 64, 48] },
    { left: 18, operator: '+', right: 24, choices: [40, 42, 44, 46] },
    { left: 63, operator: '−', right: 19, choices: [42, 46, 44, 54] },
    { left: 9, operator: '×', right: 6, choices: [48, 56, 54, 64] },
    { left: 72, operator: '÷', right: 8, choices: [8, 7, 9, 6] }
  ];
  const answers = document.querySelectorAll('.answer-option');
  const feedback = document.getElementById('feedback');
  const questionNumber = document.getElementById('questionNumber');
  const questionNode = document.getElementById('question');
  const progressTrack = document.querySelector('.progress-track');
  const progressBar = document.getElementById('progressBar');
  const answerGrid = document.querySelector('.answer-grid');
  const nextQuestion = document.getElementById('nextQuestion');
  const scoreValue = document.getElementById('scoreValue');
  const scoreTotal = document.getElementById('scoreTotal');
  const scoreBar = document.getElementById('scoreBar');
  const scoreCaption = document.getElementById('scoreCaption');
  const operatorFunctions = {
    '+': (left, right) => left + right,
    '−': (left, right) => left - right,
    '×': (left, right) => left * right,
    '÷': (left, right) => left / right
  };
  let currentIndex = 0;
  let correctCount = 0;
  let completedCount = 0;
  let answered = false;
  let complete = false;

  function answerFor(question) {
    const calculate = operatorFunctions[question.operator];
    if (!calculate) throw new Error(`Unsupported math operator: ${question.operator}`);
    return calculate(question.left, question.right);
  }

  function updateProgress() {
    const percent = completedCount / questions.length * 100;
    progressBar.style.width = `${percent}%`;
    progressTrack.setAttribute('aria-valuenow', String(completedCount));
    scoreValue.textContent = correctCount;
    scoreBar.style.width = `${correctCount / questions.length * 100}%`;
  }

  function renderQuestion() {
    const question = questions[currentIndex];
    questionNumber.textContent = `QUESTION ${String(currentIndex + 1).padStart(2, '0')} / ${String(questions.length).padStart(2, '0')}`;
    questionNode.replaceChildren(
      document.createTextNode(String(question.left)),
      Object.assign(document.createElement('span'), { textContent: question.operator }),
      document.createTextNode(String(question.right)),
      Object.assign(document.createElement('b'), { textContent: '=' }),
      Object.assign(document.createElement('i'), { textContent: '?' })
    );
    questionNode.setAttribute('aria-label', `${question.left} ${question.operator} ${question.right}`);
    answers.forEach((answer, index) => {
      answer.textContent = question.choices[index];
      answer.disabled = false;
      answer.classList.remove('selected', 'correct', 'incorrect');
      answer.setAttribute('aria-pressed', 'false');
    });
    document.querySelector('.question-label').textContent = 'What is the answer?';
    feedback.textContent = 'Choose an answer to continue.';
    feedback.classList.remove('correct', 'incorrect');
    answerGrid.hidden = false;
    answered = false;
    nextQuestion.hidden = true;
    updateProgress();
  }

  answers.forEach(answer => {
    answer.addEventListener('click', () => {
      if (answered || complete) return;
      answered = true;
      completedCount += 1;
      const currentQuestion = questions[currentIndex];
      const correctAnswer = answerFor(currentQuestion);
      const isCorrect = Number(answer.textContent) === correctAnswer;

      answers.forEach(option => {
        option.disabled = true;
        if (Number(option.textContent) === correctAnswer) option.classList.add('correct');
      });
      answer.classList.add('selected', isCorrect ? 'correct' : 'incorrect');
      answer.setAttribute('aria-pressed', 'true');
      feedback.textContent = isCorrect
        ? `Correct! ${currentQuestion.left} ${currentQuestion.operator} ${currentQuestion.right} = ${correctAnswer}.`
        : `Not quite. The answer is ${correctAnswer}.`;
      feedback.classList.add(isCorrect ? 'correct' : 'incorrect');
      if (isCorrect) correctCount += 1;
      scoreCaption.textContent = `Answered ${completedCount} of ${questions.length}`;
      nextQuestion.textContent = currentIndex === questions.length - 1 ? 'Finish session' : 'Next question';
      nextQuestion.hidden = false;
      updateProgress();
    });
  });

  nextQuestion.addEventListener('click', () => {
    if (complete) {
      currentIndex = 0;
      correctCount = 0;
      completedCount = 0;
      complete = false;
      scoreCaption.textContent = 'Correct answers';
      renderQuestion();
    } else if (currentIndex < questions.length - 1) {
      currentIndex += 1;
      renderQuestion();
    } else {
      complete = true;
      questionNumber.textContent = 'SESSION COMPLETE';
      document.querySelector('.question-label').textContent = 'Your score';
      questionNode.textContent = `${correctCount} / ${questions.length}`;
      questionNode.setAttribute('aria-label', `You got ${correctCount} out of ${questions.length} correct`);
      answerGrid.hidden = true;
      feedback.textContent = 'Nice work. Start again whenever you are ready.';
      feedback.classList.remove('incorrect');
      feedback.classList.add('correct');
      scoreCaption.textContent = 'Session complete';
      nextQuestion.textContent = 'Start again';
      updateProgress();
    }
  });

  document.querySelectorAll('[data-games-link]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const gamesTab = window.open('about:blank', '_blank');
      if (!gamesTab) {
        window.alert('Please allow pop-ups to open Games in a new tab.');
        return;
      }

      gamesTab.document.title = 'Games';
      gamesTab.document.documentElement.style.cssText = 'width:100%;height:100%;';
      gamesTab.document.body.style.cssText = 'width:100%;height:100%;margin:0;overflow:hidden;background:#fff;';
      const frame = gamesTab.document.createElement('iframe');
      frame.title = 'Games';
      frame.src = new URL('/unb/games.html', location.href).href;
      frame.allow = 'fullscreen; autoplay; gamepad';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'no-referrer';
      frame.style.cssText = 'display:block;width:100%;height:100%;border:0;';
      gamesTab.document.body.replaceChildren(frame);
    });
  });

  renderQuestion();
})();