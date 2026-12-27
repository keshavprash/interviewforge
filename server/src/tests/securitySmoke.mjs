const baseURL = process.env.SMOKE_BASE_URL || "http://localhost:5000/api";
const expect = (condition, message) => { if (!condition) throw new Error(message); };

const health = await fetch(`${baseURL}/health`);
expect(health.status === 200, "Health endpoint failed");
expect(health.headers.get("x-content-type-options") === "nosniff", "Helmet content-type protection is missing");
expect(health.headers.get("x-frame-options"), "Helmet frame protection is missing");

const allowed = await fetch(`${baseURL}/health`, { headers: { Origin: "http://localhost:5174" } });
expect(allowed.headers.get("access-control-allow-origin") === "http://localhost:5174", "Allowed CORS origin was rejected");
const denied = await fetch(`${baseURL}/health`, { headers: { Origin: "https://attacker.example" } });
expect(!denied.headers.get("access-control-allow-origin"), "Untrusted CORS origin was allowed");

const admin = await fetch(`${baseURL}/admin/users`);
expect(admin.status === 401, "Admin endpoint is not authentication protected");
const invalidToken = await fetch(`${baseURL}/auth/me`, { headers: { Authorization: "Bearer invalid.jwt.token" } });
expect(invalidToken.status === 401, "Invalid JWT was accepted");

const email = `security_${Date.now()}@example.com`;
const registration = await fetch(`${baseURL}/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Security Test", email, password: "Password123!" }) });
expect(registration.status === 201, "Security test registration failed");
const cookie = registration.headers.get("set-cookie") || "";
expect(/HttpOnly/i.test(cookie), "Authentication cookie is not HttpOnly");
expect(/SameSite=Lax/i.test(cookie), "Development authentication cookie has an unsafe SameSite policy");

console.log("Security smoke passed: Helmet, CORS, JWT rejection, RBAC protection, and cookie attributes");
