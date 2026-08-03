"use client";

import React from "react";
import { Copy, Info, TriangleAlert } from "lucide-react";
import { copyToClipboard } from "./eventFormatting";

interface EventPayloadViewerProps {
  /**
   * `BackOfficeBillingEventDetail.payload`, typed `unknown` by the API layer on purpose: it
   * is a redacted allow-listed projection whose keys depend on the Stripe event type, and the
   * size-cap path adds a `_truncatedKeys` entry no fixed shape would describe. Nothing is
   * read off it without narrowing first.
   */
  payload: unknown;
  payloadTruncated: boolean;
  payloadUnparseable: boolean;
}

/** A plain object — not an array, not null. The one narrowing this file needs. */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * The `_truncatedKeys` the size-cap path adds, if this payload has one.
 *
 * Every step is checked: the payload may not be an object, the key may be absent, and its
 * value may be anything at all. Non-string members are dropped rather than coerced — a number
 * printed in a list of "fields that were dropped" would read as a field name.
 */
const readTruncatedKeys = (payload: unknown): string[] => {
  if (!isRecord(payload)) return [];
  const raw = payload._truncatedKeys;
  if (!Array.isArray(raw)) return [];
  return raw.filter((key): key is string => typeof key === "string");
};

type PayloadText =
  | { kind: "text"; text: string }
  | { kind: "absent" }
  | { kind: "unserializable" };

/**
 * `JSON.stringify(payload, null, 2)`, with both of its failure modes handled.
 *
 * It **returns `undefined`** (not a string) for `undefined`, a function or a symbol, and it
 * **throws** on a circular structure or a BigInt. Rendering either outcome naively puts the
 * literal word "undefined" in a code block, or takes the drawer down with an exception.
 */
const toPayloadText = (payload: unknown): PayloadText => {
  if (payload === undefined || payload === null) return { kind: "absent" };

  let serialized: string | undefined;
  try {
    serialized = JSON.stringify(payload, null, 2);
  } catch {
    return { kind: "unserializable" };
  }

  if (typeof serialized !== "string" || serialized === "") {
    return { kind: "absent" };
  }
  return { kind: "text", text: serialized };
};

const Notice = ({
  tone,
  children,
}: {
  tone: "info" | "warning";
  children: React.ReactNode;
}) => {
  const chrome =
    tone === "warning"
      ? "bg-amber-50 border-amber-200 text-amber-800"
      : "bg-blue-50 border-blue-200 text-blue-800";
  const Icon = tone === "warning" ? TriangleAlert : Info;

  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 ${chrome}`}
    >
      <Icon aria-hidden="true" className="w-4 h-4 shrink-0 mt-0.5" />
      <p className="text-xs leading-relaxed">{children}</p>
    </div>
  );
};

/**
 * The read-only payload view.
 *
 * The payload originates from an external system, so it is rendered as **text only**:
 * `JSON.stringify` into a `<pre>`, no syntax-highlighting library, no
 * `dangerouslySetInnerHTML`, and no value from it is ever used as an href, src or style. A
 * payload string containing markup therefore shows as literal characters.
 *
 * `payloadTruncated` and `payloadUnparseable` are independent booleans and each gets its own
 * notice: one means "this is less than what Stripe sent", the other means "the stored blob
 * was not readable JSON", and collapsing them would tell an operator the wrong thing about
 * what they are looking at.
 */
const EventPayloadViewer = ({
  payload,
  payloadTruncated,
  payloadUnparseable,
}: EventPayloadViewerProps) => {
  const rendered = toPayloadText(payload);
  const truncatedKeys = readTruncatedKeys(payload);

  return (
    <div className="flex flex-col gap-3">
      <Notice tone="info">
        This is a <strong>redacted, allow-listed projection</strong> of the
        Stripe event — not the raw event. Fields outside the allow-list were
        removed before the event was stored, so an absent key here does not mean
        Stripe did not send one. Inspect the event in Stripe for the full body.
      </Notice>

      {payloadUnparseable && (
        <Notice tone="warning">
          The stored payload could not be parsed as JSON, so there is nothing to
          show below — the API sends <code>payload: null</code> in this case, not
          a partial body. This is a storage/serialization problem on our side;
          the event itself was still recorded and its metadata above is
          unaffected.
        </Notice>
      )}

      {payloadTruncated && (
        <Notice tone="warning">
          The stored payload exceeded the size cap and was{" "}
          <strong>truncated</strong>. Fields are missing from the JSON below.
          {truncatedKeys.length > 0 && (
            <>
              {" "}
              Dropped keys: {truncatedKeys.join(", ")}.
            </>
          )}
        </Notice>
      )}

      {rendered.kind === "text" ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Payload
            </p>
            <button
              type="button"
              onClick={() => {
                // Fire-and-forget: `copyToClipboard` never rejects, so there is no rejection
                // to propagate out of the handler.
                void copyToClipboard(rendered.text, "Payload");
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
            >
              <Copy aria-hidden="true" className="w-3.5 h-3.5" />
              Copy JSON
            </button>
          </div>
          <pre className="max-h-96 overflow-auto rounded-xl bg-gray-950 px-4 py-3 text-xs leading-relaxed text-gray-100 whitespace-pre">
            {rendered.text}
          </pre>
        </>
      ) : rendered.kind === "unserializable" ? (
        <Notice tone="warning">
          The payload could not be turned back into JSON for display — it holds
          a structure `JSON.stringify` cannot represent (a cycle, or a value
          outside JSON). Its metadata above is unaffected; inspect the event in
          Stripe for the full body.
        </Notice>
      ) : payloadUnparseable ? (
        /*
         * `absent` and `unparseable` arrive as the SAME payload value and must not render the
         * same way. The backend hard-couples them — `billing-events.service.ts` returns
         * `payload: payloadUnparseable ? null : redactedPayload` — so every unparseable event
         * also has `payload: null` and would otherwise fall into the branch below and be
         * described as "an empty projection, not a failed read". That is the exact inverse of
         * what happened, and it contradicts the notice rendered above it.
         */
        <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50/40 px-4 py-6 text-center">
          <p className="text-sm text-amber-800">
            Nothing could be recovered from the stored payload.
          </p>
          <p className="mt-1 text-xs text-amber-700">
            The blob in `billing_history` did not parse as JSON, so there is no
            projection to show — this is a failed read, not an empty one. The
            metadata above came from indexed columns and is unaffected; inspect
            the event in Stripe for the body as delivered.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-200 px-4 py-6 text-center">
          <p className="text-sm text-gray-500">
            No payload was stored for this event.
          </p>
          <p className="mt-1 text-xs text-gray-400">
            The redaction step keeps nothing for event types with no allow-listed
            fields. This is an empty projection, not a failed read.
          </p>
        </div>
      )}
    </div>
  );
};

export default EventPayloadViewer;
