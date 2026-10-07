// Pure grader. Given a question and a learner response, returns whether it is
// correct plus the expected answer for reveal. The view decides when to reveal.
// Supports the lesson question types; more types slot in without changing call
// sites.

function normalize(value) {
  return String(value == null ? "" : value).trim().replace(/\s+/g, " ");
}

function sameArray(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((value, index) => value === right[index]);
}

export function grade(question, response) {
  if (!question) return { correct: false, expected: null, given: response };
  const expected = question.answer;
  let correct = false;

  switch (question.type) {
    case "multiple-choice":
    case "predict-output":
      correct = Number(response) === Number(expected);
      break;
    case "multiple-select":
      correct = sameArray(response, expected);
      break;
    case "true-false":
      correct = Boolean(response) === Boolean(expected);
      break;
    case "code-completion":
    case "fill-code": {
      const given = Array.isArray(response) ? response : [response];
      const answers = Array.isArray(expected) ? expected : [expected];
      correct = given.length === answers.length
        && answers.every((value, index) => normalize(value) === normalize(given[index]));
      break;
    }
    case "short-answer": {
      const accepted = [expected, ...(question.aliases || [])].map(normalize);
      correct = accepted.includes(normalize(response));
      break;
    }
    case "find-bug":
      correct = normalize(response) !== "" && normalize(response) === normalize(expected);
      break;
    default:
      correct = false;
  }

  return { correct, expected, given: response };
}
