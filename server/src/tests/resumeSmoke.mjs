// Resume smoke test for resume upload + analysis + history
// Usage: node server/src/tests/resumeSmoke.mjs

const baseURL = process.env.SMOKE_BASE_URL || "http://localhost:5000/api";

// No external secrets required. Tests will auto-auth and capture cookies/JWT automatically.




const makeTestPdfBytes = () => {
  // Small, consistent PDF.
  // Note: this is only for smoke-testing API stability + persistence.
  const pdf = `%PDF-1.3\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 44 >>\nstream\nBT\n/F1 12 Tf\n72 108 Td\n(Hello) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000010 00000 n \n0000000062 00000 n \n0000000117 00000 n \n0000000214 00000 n \ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n280\n%%EOF`;
  return Buffer.from(pdf, "utf8");
};

const main = async () => {
  const { getOrCreateTestSession } = await import("./e2eAuthClient.mjs");
  const session = await getOrCreateTestSession();

  const fileBytes = makeTestPdfBytes();

  const formData = new FormData();
  const blob = new Blob([fileBytes], { type: "application/pdf" });
  formData.append("resume", blob, "resume.pdf");

  // Reuse the authenticated session for all subsequent requests.
  const uploadRes = await session.authedRequest("/resumes", {
    method: "POST",
    body: formData
  });

  console.log("POST /resumes", uploadRes.status, uploadRes.data);
  if (uploadRes.status !== 201) {
    throw new Error(`Resume upload failed (expected 201) got ${uploadRes.status}`);
  }

  const historyRes = await session.authedRequest("/resumes", {
    method: "GET"
  });

  console.log("GET /resumes", historyRes.status, historyRes.data);
  if (historyRes.status !== 200) throw new Error("Resume history failed");

  const resumeId = uploadRes.data?.resume?._id;
  const fileRes = await fetch(`${baseURL}/resumes/${resumeId}/file`, {
    headers: session.authHeaders
  });
  console.log("GET /resumes/:id/file", fileRes.status, fileRes.headers.get("content-type"));
  if (fileRes.status !== 200 || !fileRes.headers.get("content-type")?.includes("application/pdf")) {
    throw new Error("Authenticated resume file retrieval failed");
  }

  console.log("Resume smoke tests completed.");
};


main().catch((err) => {
  console.error("Resume smoke failed:", err?.message || err);
  process.exit(1);
});
