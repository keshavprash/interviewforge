import swaggerJSDoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AI Interview Preparation Platform API",
      version: "1.0.0",
      description: "REST API for authentication, resume analysis, interviews, coding challenges, dashboards, and admin workflows."
    },
    servers: [{ url: "http://localhost:5000" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" }
      }
    },
    paths: {
      "/api/auth/register": { post: { tags: ["Auth"], summary: "Register a user" } },
      "/api/auth/login": { post: { tags: ["Auth"], summary: "Login with email and password" } },
      "/api/auth/logout": { post: { tags: ["Auth"], summary: "Clear auth cookie" } },
      "/api/auth/forgot-password": { post: { tags: ["Auth"], summary: "Generate password reset token" } },
      "/api/auth/reset-password/{token}": { post: { tags: ["Auth"], summary: "Reset password using token" } },
      "/api/auth/providers": { get: { tags: ["Auth"], summary: "Get configured authentication providers" } },
      "/api/users/profile": {
        get: { tags: ["Users"], summary: "Get the authenticated profile", security: [{ bearerAuth: [] }] },
        patch: { tags: ["Users"], summary: "Update the authenticated profile", security: [{ bearerAuth: [] }] }
      },
      "/api/users/password": { patch: { tags: ["Users"], summary: "Change the local account password", security: [{ bearerAuth: [] }] } },
      "/api/notifications": { get: { tags: ["Notifications"], summary: "List notifications", security: [{ bearerAuth: [] }] } },
      "/api/notifications/read-all": { patch: { tags: ["Notifications"], summary: "Mark all notifications as read", security: [{ bearerAuth: [] }] } },
      "/api/catalog": { get: { tags: ["Catalog"], summary: "List active categories, exams, roles, and companies" } },
      "/api/admin/catalog": {
        get: { tags: ["Admin"], summary: "List all catalog entries", security: [{ bearerAuth: [] }] },
        post: { tags: ["Admin"], summary: "Create a category, exam, role, or company", security: [{ bearerAuth: [] }] }
      },
      "/api/resumes": {
        post: { tags: ["Resumes"], summary: "Upload and analyze a PDF resume", security: [{ bearerAuth: [] }] },
        get: { tags: ["Resumes"], summary: "List resume analysis history", security: [{ bearerAuth: [] }] }
      },
      "/api/resumes/{id}/file": { get: { tags: ["Resumes"], summary: "Download an owned resume PDF", security: [{ bearerAuth: [] }] } },
      "/api/interviews": {
        post: { tags: ["Interviews"], summary: "Start mock interview", security: [{ bearerAuth: [] }] },
        get: { tags: ["Interviews"], summary: "List interview history", security: [{ bearerAuth: [] }] }
      },
      "/api/interviews/{id}/submit": { post: { tags: ["Interviews"], summary: "Submit answers and generate report", security: [{ bearerAuth: [] }] } },
      "/api/interviews/{id}/recording": { post: { tags: ["Interviews"], summary: "Upload interview recording", security: [{ bearerAuth: [] }] } },
      "/api/interviews/v2": {
        post: { tags: ["Interviews V2"], summary: "Start a persistent AI interview session", security: [{ bearerAuth: [] }] },
        get: { tags: ["Interviews V2"], summary: "Get paginated interview history", security: [{ bearerAuth: [] }] }
      },
      "/api/interviews/v2/analytics": { get: { tags: ["Interviews V2"], summary: "Get interview score trends and analytics", security: [{ bearerAuth: [] }] } },
      "/api/interviews/v2/{id}/next": { get: { tags: ["Interviews V2"], summary: "Get or resume the next interview question", security: [{ bearerAuth: [] }] } },
      "/api/interviews/v2/{id}/session": { get: { tags: ["Interviews V2"], summary: "Restore persisted session state", security: [{ bearerAuth: [] }] } },
      "/api/interviews/v2/{id}/answer": { post: { tags: ["Interviews V2"], summary: "Submit and score an answer", security: [{ bearerAuth: [] }] } },
      "/api/interviews/v2/{id}/transcript": { patch: { tags: ["Interviews V2"], summary: "Auto-save the live transcript", security: [{ bearerAuth: [] }] } },
      "/api/interviews/v2/{id}/end": { post: { tags: ["Interviews V2"], summary: "End session and generate final report", security: [{ bearerAuth: [] }] } },
      "/api/interviews/v2/{id}/report": { get: { tags: ["Interviews V2"], summary: "Get a detailed interview report", security: [{ bearerAuth: [] }] } },
      "/api/interviews/v2/{id}/feedback": { get: { tags: ["Interviews V2"], summary: "Get per-question AI feedback", security: [{ bearerAuth: [] }] } },
      "/api/coding/challenges": { get: { tags: ["Coding"], summary: "List coding challenges" } },
      "/api/coding/challenges/{slug}": { get: { tags: ["Coding"], summary: "Get coding challenge by slug" } },
      "/api/coding/challenges/{id}/submit": { post: { tags: ["Coding"], summary: "Submit code for evaluation", security: [{ bearerAuth: [] }] } },
      "/api/coding/healthcheck": { post: { tags: ["Coding"], summary: "Check code runner availability" } },
      "/api/coding/leaderboard": { get: { tags: ["Coding"], summary: "Get leaderboard" } },
      "/api/dashboard": { get: { tags: ["Dashboard"], summary: "Get user dashboard data", security: [{ bearerAuth: [] }] } },
      "/api/admin/analytics": { get: { tags: ["Admin"], summary: "Get admin analytics", security: [{ bearerAuth: [] }] } },
      "/api/admin/users": { get: { tags: ["Admin"], summary: "List users", security: [{ bearerAuth: [] }] } },
      "/api/admin/users/{id}/role": { patch: { tags: ["Admin"], summary: "Update a user role", security: [{ bearerAuth: [] }] } },
      "/api/admin/challenges": { post: { tags: ["Admin"], summary: "Create a coding challenge", security: [{ bearerAuth: [] }] } },
      "/api/admin/questions": {
        get: { tags: ["Admin"], summary: "List interview questions", security: [{ bearerAuth: [] }] },
        post: { tags: ["Admin"], summary: "Create interview question", security: [{ bearerAuth: [] }] }
      }
    }
  },
  apis: ["./src/routes/*.js"]
});
