import React from "react";
import { Invoice } from "./types";

/**
 * Generates the invoice PDF on the client and triggers a download.
 * `@react-pdf/renderer` and the document are imported lazily so the heavy
 * renderer never ends up in the initial bundle or runs during SSR.
 */
export async function downloadInvoicePdf(invoice: Invoice): Promise<void> {
  const [{ pdf }, { default: InvoiceDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./InvoiceDocument"),
  ]);

  // `pdf()` is typed to accept a <Document> element; cast our wrapper element
  // to that exact parameter type so it composes without `any`.
  const element = React.createElement(InvoiceDocument, {
    invoice,
  }) as unknown as Parameters<typeof pdf>[0];

  const blob = await pdf(element).toBlob();

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${invoice.invoiceNo}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
