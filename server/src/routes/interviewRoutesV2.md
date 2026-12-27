V2 Interview API

Base: /api/interviews

- POST /v2
  body: { type, role, difficulty, categories }

- GET /v2/:id/next
  returns: { interviewId, nextQuestion }

- POST /v2/:id/answer
  body: { questionId, answer }

- POST /v2/:id/end

- GET /v2

- GET /v2/:id/report

