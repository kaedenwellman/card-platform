"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { createProject, deleteAdminFile, deleteFile, postMessage, updateStatus, type PortalState } from "@/lib/portal-actions";
import { STAGES, type StageId } from "@/lib/portal-shared";

export const field = "w-full rounded-lg border border-[#c9b8a3] bg-white px-3.5 py-2.5 text-base outline-none focus:border-gold";
export const btn = "rounded-full bg-ink px-5 py-2.5 text-[15px] font-semibold text-bg hover:bg-gold hover:text-white disabled:opacity-60";

function Err({ state }: { state: PortalState }) {
  return state?.error && !state.ok ? (
    <p className="text-sm text-red-700" role="alert">
      {state.error}
    </p>
  ) : null;
}

// Admin: add a client project (the client is emailed an invite).
export function NewProjectForm() {
  const [state, action, pending] = useActionState<PortalState, FormData>(createProject, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <label className="flex flex-col gap-1 text-sm text-muted">
        Client email
        <input name="clientEmail" type="email" required className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Client name
        <input name="clientName" className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Business
        <input name="businessName" className={field} />
      </label>
      <button disabled={pending} className={btn}>
        {pending ? "Adding…" : "Add project"}
      </button>
      <div className="sm:col-span-4">
        <Err state={state} />
        {state?.ok && <p className="text-sm text-muted">Added. The client got an email with a link to sign up.</p>}
      </div>
    </form>
  );
}

// Admin: move the project along and tell the client what's happening.
export function StatusForm({ projectId, stage, note, siteUrl, vercelProject }: { projectId: string; stage: StageId; note: string; siteUrl: string | null; vercelProject: string | null }) {
  const [state, action, pending] = useActionState<PortalState, FormData>(updateStatus, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="projectId" value={projectId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-muted">
          Stage
          <select name="stage" defaultValue={stage} className={field}>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-muted">
          Site link (preview or live)
          <input name="siteUrl" type="url" defaultValue={siteUrl ?? ""} placeholder="https://" className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Vercel project for their site (bought domains get attached to it)
        <input name="vercelProject" defaultValue={vercelProject ?? ""} placeholder="e.g. rivera-plumbing-site" maxLength={100} className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        What&apos;s happening right now (the client sees this)
        <textarea name="statusNote" rows={3} defaultValue={note} maxLength={2000} className={field} />
      </label>
      <div className="flex items-center gap-4">
        <button disabled={pending} className={btn}>
          {pending ? "Saving…" : "Save and notify client"}
        </button>
        {state?.ok && <span className="text-sm text-muted">Saved. The client was emailed.</span>}
      </div>
      <Err state={state} />
    </form>
  );
}

// Comments and concerns, for clients and Kaeden alike.
export function MessageForm({ projectId, isAdmin }: { projectId: string; isAdmin: boolean }) {
  const [state, action, pending] = useActionState<PortalState, FormData>(postMessage, null);
  const [kind, setKind] = useState<"comment" | "concern">("comment");
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="kind" value={kind} />
      {!isAdmin && (
        <div className="flex gap-2" role="radiogroup" aria-label="Type of message">
          {(["comment", "concern"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              onClick={() => setKind(k)}
              className={`rounded-full border px-4 py-1.5 text-sm ${kind === k ? "border-gold bg-gold text-white" : "border-[#c9b8a3] bg-white"}`}
            >
              {k === "comment" ? "Suggestion or change" : "Concern or problem"}
            </button>
          ))}
        </div>
      )}
      <textarea
        name="body"
        rows={4}
        required
        maxLength={4000}
        placeholder={isAdmin ? "Reply to the client…" : kind === "concern" ? "What's wrong? I'll look at it right away." : "Ideas, changes, questions, anything."}
        className={field}
      />
      <div className="flex items-center gap-4">
        <button disabled={pending} className={btn}>
          {pending ? "Sending…" : isAdmin ? "Send reply" : "Send to Kaeden"}
        </button>
        {state?.ok && <span className="text-sm text-muted">Sent.</span>}
      </div>
      <Err state={state} />
    </form>
  );
}

export function DeleteFileButton({ projectId, fileId }: { projectId: string; fileId: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm("Delete this file?")) start(async () => void (await deleteFile(projectId, fileId)));
      }}
      className="text-xs text-muted underline underline-offset-2 hover:text-red-700"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}

export function DeleteAdminFileButton({ fileId }: { fileId: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm("Delete this file for good?")) start(async () => void (await deleteAdminFile(fileId)));
      }}
      className="text-xs text-muted underline underline-offset-2 hover:text-red-700"
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}
