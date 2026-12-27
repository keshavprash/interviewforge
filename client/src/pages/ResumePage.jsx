import { Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PageHeader } from "../components/PageHeader.jsx";
import { fetchResumes, uploadResume } from "../features/resume/resumeSlice.js";
import { API_BASE_URL } from "../services/api.js";

export function ResumePage() {
  const dispatch = useDispatch();
  const { items: resumes, status, error } = useSelector((state) => state.resumes);
  const [file, setFile] = useState(null);

  useEffect(() => {
    dispatch(fetchResumes());
  }, [dispatch]);

  return (
    <>
      <PageHeader title="Resume Analyzer" subtitle="Upload PDF resumes, store them in Cloudinary, and get ATS-focused recommendations." />
      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      <form className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900" onSubmit={(e) => { e.preventDefault(); if (file) dispatch(uploadResume(file)); }}>
        <label className="flex cursor-pointer flex-col items-center rounded-lg border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
          <Upload className="mb-3" />
          <span className="font-medium">{file?.name || "Choose PDF resume"}</span>
          <input className="sr-only" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0])} />
        </label>
        <button disabled={status === "loading"} className="mt-4 rounded-md bg-teal-700 px-5 py-2 text-white disabled:cursor-wait disabled:opacity-60">{status === "loading" ? "Please wait…" : "Analyze Resume"}</button>
      </form>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {resumes.map((resume) => (
          <article className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900" key={resume._id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold">{resume.originalName}</h2>
                <p className="text-sm text-slate-500">{new Date(resume.createdAt).toLocaleString()}</p>
              </div>
              <strong className="text-3xl text-teal-700">{resume.atsScore}</strong>
            </div>
            <p className="mt-4 text-sm">Missing skills: {resume.missingSkills?.join(", ") || "None"}</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {resume.suggestions?.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}
            </ul>
            <a className="mt-4 inline-block text-sm font-medium text-teal-700" href={`${API_BASE_URL}/resumes/${resume._id}/file`} target="_blank" rel="noreferrer">View uploaded PDF</a>
          </article>
        ))}
        {status !== "loading" && !resumes.length && !error && <p className="text-sm text-slate-500">Upload your first PDF to create an ATS analysis.</p>}
      </div>
    </>
  );
}
