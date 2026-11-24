import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, errorText } from "../api";
import { isRequester, useMe } from "../App";
import { Dropzone, type LocalFile } from "../components/Dropzone";
import { Alert, formatBytes } from "../components/ui";
import type { EmployeeRequest, Preview } from "../types";
import { saveTrackingAccess } from "../trackingAccess";

const REQUIREMENT_FIELDS = [
  {
    key: "business_problem",
    label: "Problem",
    example: "Employees cannot check access-request status, so they contact IT for updates.",
  },
  {
    key: "objective",
    label: "Objective / Goal",
    example: "Show request status so that employees can see progress without contacting IT.",
  },
  {
    key: "stakeholders",
    label: "Stakeholders / Users",
    example: "Employees submit requests; IT administrators review them; managers track team requests.",
  },
  {
    key: "scope",
    label: "Scope (in scope / out of scope)",
    example: "In scope: submit and track access requests. Out of scope: change HR records.",
  },
  {
    key: "constraints",
    label: "Constraints / Compliance",
    example: "Must use company sign-in and follow data-retention and access-control policies.",
  },
  {
    key: "success_criteria",
    label: "Success criteria",
    example: "90% of requests receive an initial review within one business day.",
  },
];

type Edit = { include: boolean; text: string };

export function NewRequestPage() {
  const { me } = useMe();
  const navigate = useNavigate();
  const [fields, setFields] = useState<Record<string, string>>({});
  const [additionalText, setAdditionalText] = useState("");
  const [autofilled, setAutofilled] = useState<{ keys: string[]; source: string | null }>({
    keys: [],
    source: null,
  });
  const [files, setFiles] = useState<LocalFile[]>([]);
  const [reading, setReading] = useState<"" | "busy" | "done" | "none" | "error">("");
  const readSeq = useRef(0);
  const fieldsRef = useRef(fields);
  fieldsRef.current = fields;
  const [preview, setPreview] = useState<Preview | null>(null);
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [busy, setBusy] = useState<"" | "preview" | "submit">("");
  const [error, setError] = useState("");
  const idemKey = useRef<string>("");
  const previewHeading = useRef<HTMLHeadingElement>(null);

  const cfg = me.config;
  const blocked = files.some((f) => f.problem);
  const pasted = additionalText.trim();
  const pastedTooLong = pasted.length > cfg.max_pasted_chars;
  const hasContent = pasted || files.length || REQUIREMENT_FIELDS.some((f) => (fields[f.key] ?? "").trim());

  const totalBytes = useMemo(() => files.reduce((n, f) => n + f.file.size, 0), [files]);

  if (!isRequester(me))
    return <Alert kind="info">Submitting requirements needs the Requester role in the portal.</Alert>;

  // Reads newly added documents and fills the Requirement details the submitter has left empty.
  async function readDocuments(selected: LocalFile[]) {
    const usable = selected.filter((f) => !f.problem);
    const seq = ++readSeq.current;
    if (!usable.length) {
      setReading("");
      return;
    }
    setReading("busy");
    try {
      const form = new FormData();
      form.set("fields", JSON.stringify(fields));
      usable.forEach((f) => form.append("files", f.file, f.file.name));
      const r = await api<NonNullable<Preview["autofill"]>>("/api/intake/autofill", { form });
      if (seq !== readSeq.current) return; // a newer selection superseded this one
      const current = fieldsRef.current;
      const picked = Object.fromEntries(Object.entries(r.fields).filter(([k]) => !(current[k] ?? "").trim()));
      const added = Object.keys(picked);
      setFields((cur) => ({ ...cur, ...picked }));
      setAutofilled((prev) => ({ keys: [...new Set([...prev.keys, ...added])], source: r.source }));
      setReading(added.length ? "done" : "none");
    } catch {
      if (seq === readSeq.current) setReading("error");
    }
  }

  async function runPreview() {
    setError("");
    setBusy("preview");
    try {
      const form = new FormData();
      form.set("fields", JSON.stringify(fields));
      form.set("pasted_text", pasted);
      files.forEach((f) => form.append("files", f.file, f.file.name));
      const p = await api<Preview>("/api/intake/preview", { form });
      const filled = p.autofill?.fields ?? {};
      if (Object.keys(filled).length) setFields((current) => ({ ...current, ...filled }));
      setAutofilled({ keys: Object.keys(filled), source: p.autofill?.source ?? null });
      setPreview(p);
      setEdits(Object.fromEntries(p.files.map((f) => [f.id, { include: !f.error, text: f.text }])));
      idemKey.current = crypto.randomUUID();
      setTimeout(() => previewHeading.current?.focus(), 0);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy("");
    }
  }

  async function submit() {
    if (!preview || busy) return;
    setError("");
    setBusy("submit");
    try {
      const body = {
        draft_id: preview.draft_id,
        fields,
        pasted_text: pasted,
        files: preview.files.map((f) => ({
          id: f.id,
          include: edits[f.id]?.include ?? false,
          text: edits[f.id]?.text ?? f.text,
        })),
      };
      const r = await api<{ request: EmployeeRequest; tracking_token?: string }>("/api/requests", {
        json: body,
        headers: { "Idempotency-Key": idemKey.current },
      });
      let trackingSaved = true;
      if (r.tracking_token) {
        try {
          saveTrackingAccess(r.request.id, r.tracking_token);
        } catch {
          trackingSaved = false;
        }
      }
      navigate(`/my-requests/${r.request.id}`, {
        state: { request: r.request, tracking_token: r.tracking_token, tracking_saved: trackingSaved },
      });
    } catch (e) {
      setError(errorText(e));
      setBusy("");
    }
  }

  return (
    <>
      <h1>New requirement</h1>
      {error && <Alert kind="error">{error}</Alert>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runPreview();
        }}
      >
        <div className="card">
          <h2>Supporting documents</h2>
          <p className="hint">
            Upload your requirement documents in any format and the Requirement details below are filled in for you from
            them. You can also type the details yourself.
          </p>
          <Dropzone
            files={files}
            onChange={(f) => {
              const added = f.filter((x) => !files.includes(x));
              setFiles(f);
              setPreview(null);
              if (added.length) void readDocuments(added);
            }}
            allowed={cfg.allowed_extensions}
            maxFiles={cfg.max_files}
            maxMb={cfg.max_file_mb}
          />
          {totalBytes > cfg.max_total_mb * 1024 * 1024 && (
            <Alert kind="error">
              Total size {formatBytes(totalBytes)} is over the {cfg.max_total_mb} MB limit.
            </Alert>
          )}
          <div role="status" aria-live="polite">
            {reading === "busy" && (
              <Alert kind="info">
                Reading your documents and filling in the Requirement details… This can take a minute or two.
              </Alert>
            )}
            {reading === "none" && (
              <Alert kind="info">
                Your documents did not state any of the empty details. Fill them in, or submit and AISDLC will ask for
                anything it needs.
              </Alert>
            )}
            {reading === "error" && (
              <Alert kind="warn">
                The documents could not be read automatically. Fill in the details yourself; the documents are still
                attached.
              </Alert>
            )}
          </div>

          <h2>Requirement details</h2>
          {autofilled.keys.length > 0 && (
            <Alert kind="info" title="Filled from your documents">
              {autofilled.source === "ai"
                ? "Copilot read your documents and filled the fields marked below, using only what they say."
                : "The fields marked below were taken from matching headings in your documents."}{" "}
              Check them and correct anything before you submit.
            </Alert>
          )}
          {REQUIREMENT_FIELDS.map((f) => (
            <div className="field" key={f.key}>
              <label htmlFor={`f-${f.key}`}>
                {f.label}
                {autofilled.keys.includes(f.key) && <span className="badge">Filled from document</span>}
              </label>
              <textarea
                id={`f-${f.key}`}
                rows={3}
                maxLength={4000}
                placeholder={f.example}
                value={fields[f.key] ?? ""}
                onChange={(e) => {
                  setFields({ ...fields, [f.key]: e.target.value });
                  setPreview(null);
                }}
              />
            </div>
          ))}
        </div>

        <details className="card">
          <summary>Additional details (optional)</summary>
          <div className="field">
            <label htmlFor="f-title">Title</label>
            <input
              id="f-title"
              maxLength={200}
              value={fields.title ?? ""}
              onChange={(e) => {
                setFields({ ...fields, title: e.target.value });
                setPreview(null);
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="f-target_repository">Target repository</label>
            <input
              id="f-target_repository"
              maxLength={200}
              value={fields.target_repository ?? ""}
              onChange={(e) => {
                setFields({ ...fields, target_repository: e.target.value });
                setPreview(null);
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="additional-text">Additional requirement text</label>
            <textarea
              id="additional-text"
              className="big"
              maxLength={cfg.max_pasted_chars}
              value={additionalText}
              onChange={(e) => {
                setAdditionalText(e.target.value);
                setPreview(null);
              }}
            />
          </div>
        </details>

        <div className="actions">
          <button type="submit" disabled={!hasContent || blocked || pastedTooLong || busy !== ""}>
            {busy === "preview" ? "Extracting…" : "Preview"}
          </button>
          {blocked && <span className="muted">Remove the files marked with a problem first.</span>}
          {pastedTooLong && (
            <span role="alert">Additional text exceeds {cfg.max_pasted_chars.toLocaleString()} characters.</span>
          )}
        </div>
      </form>

      {preview && (
        <section aria-labelledby="preview-heading">
          <h2 id="preview-heading" ref={previewHeading} tabIndex={-1}>
            Preview
          </h2>
          <div className={`alert ${preview.completeness.missing_mandatory.length ? "warn" : "ok"}`} role="status">
            <strong>Completeness: </strong>
            {preview.completeness.hint}
            <ul>
              {preview.completeness.items.map((i) => (
                <li key={i.key}>
                  {i.detected ? "✓" : "○"} {i.label}
                  {i.mandatory ? "" : " (recommended)"}
                  {!i.detected && <span className="muted"> — {i.guidance}</span>}
                </li>
              ))}
            </ul>
          </div>

          <h3>Documents</h3>
          {preview.files.length === 0 && <p className="muted">No documents attached.</p>}
          {preview.files.map((f) => {
            const edit = edits[f.id];
            return (
              <details key={f.id} open={!!f.error}>
                <summary>
                  {f.filename}{" "}
                  {f.error ? (
                    <span className="badge danger">{f.error.message}</span>
                  ) : (
                    <span className="muted">
                      {f.kind.toUpperCase()}
                      {f.pages != null && ` · ${f.pages} pages`}
                      {f.slides != null && ` · ${f.slides} slides`}
                      {f.sheets != null && ` · ${f.sheets} sheets`} · {f.chars.toLocaleString()} characters
                      {!edit?.include && " · removed"}
                    </span>
                  )}
                  {f.injection_flags.length > 0 && <span className="badge warn">Check flagged phrases</span>}
                </summary>
                {!f.error && edit && (
                  <>
                    {f.warnings.length > 0 && (
                      <Alert kind="warn" title="Extraction notes">
                        <ul>
                          {f.warnings.map((w, i) => (
                            <li key={i}>{w}</li>
                          ))}
                        </ul>
                      </Alert>
                    )}
                    {f.injection_flags.length > 0 && (
                      <Alert kind="warn" title="Phrases that look like instructions to an AI">
                        <p>They were left unchanged. AISDLC treats document text as data, but please check them.</p>
                        <ul>
                          {f.injection_flags.map((x, i) => (
                            <li key={i}>
                              Line {x.line} ({x.phrase}): <q>{x.snippet}</q>
                            </li>
                          ))}
                        </ul>
                      </Alert>
                    )}
                    <label>
                      <input
                        type="checkbox"
                        checked={edit.include}
                        onChange={(e) => setEdits({ ...edits, [f.id]: { ...edit, include: e.target.checked } })}
                      />{" "}
                      Include this file
                    </label>
                    <label htmlFor={`t-${f.id}`}>Extracted text (you can edit it)</label>
                    <textarea
                      id={`t-${f.id}`}
                      className="mono"
                      rows={10}
                      value={edit.text}
                      disabled={!edit.include}
                      onChange={(e) => setEdits({ ...edits, [f.id]: { ...edit, text: e.target.value } })}
                    />
                  </>
                )}
              </details>
            );
          })}

          <h3>GitHub issue</h3>
          {preview.plan_error ? (
            <Alert kind="error">{preview.plan_error}</Alert>
          ) : (
            <>
              <p>
                Title: <strong>{preview.issue.title}</strong> · repository {preview.repository.full_name}
              </p>
              {(preview.issue.overflow_comments ?? 0) > 0 && (
                <Alert kind="info">
                  The text is longer than one GitHub issue allows, so {preview.issue.overflow_comments} continuation
                  comment(s) will be posted before AISDLC starts.
                  {preview.issue.uses_branch && " Full text and original files go to a separate intake branch."}
                </Alert>
              )}
              <details>
                <summary>Issue body preview (before your edits)</summary>
                <pre className="body-preview">{preview.issue.body}</pre>
              </details>
              <p className="hint">
                After you submit, the portal creates the issue, then adds the <code>sdlc:start</code> label to start
                AISDLC.
              </p>
            </>
          )}
          <div className="actions">
            <button type="button" onClick={submit} disabled={busy !== "" || !!preview.plan_error}>
              {busy === "submit" ? "Submitting…" : "Submit to AISDLC"}
            </button>
            <button type="button" className="secondary" onClick={() => setPreview(null)} disabled={busy !== ""}>
              Back to editing
            </button>
          </div>
        </section>
      )}
    </>
  );
}
