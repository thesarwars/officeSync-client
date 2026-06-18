import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
} from "@react-pdf/renderer";
import logo from "@/public/assets/auth/brandLogo.png";
import { BillingEntity, Invoice } from "./types";
import { billingCompany, billingProfile } from "./mockData";
import { STATUS_CONFIG } from "./statusConfig";
import { formatCurrency, formatDate } from "./utils";

interface InvoiceDocumentProps {
  invoice: Invoice;
  company?: BillingEntity;
  billedTo?: BillingEntity;
}

const COLORS = {
  text: "#0a0a0a",
  muted: "#6b7280",
  light: "#9ca3af",
  border: "#e5e7eb",
  rowAlt: "#f9fafb",
  primary: "#2563eb",
};

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 40,
    paddingVertical: 44,
    fontSize: 10,
    color: COLORS.text,
    fontFamily: "Helvetica",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  // Right header block: align title, invoice no, and status to one right edge.
  headerRight: { alignItems: "flex-end" },
  // Match the logo's native 624x224 aspect ratio (2.786:1) so it sits flush
  // left with no extra horizontal padding from objectFit centering.
  logo: { width: 84, height: 30 },
  invoiceTitle: {
    fontSize: 22,
    fontFamily: "Helvetica-Bold",
    color: COLORS.text,
    textAlign: "right",
  },
  invoiceNo: { fontSize: 10, color: COLORS.muted, marginTop: 4, textAlign: "right" },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 28,
  },
  metaBlock: { maxWidth: 230 },
  label: {
    fontSize: 8,
    color: COLORS.light,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
    fontFamily: "Helvetica-Bold",
  },
  entityName: { fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 2 },
  entityLine: { fontSize: 9, color: COLORS.muted, lineHeight: 1.5 },
  datesBlock: { alignItems: "flex-end" },
  dateLine: { fontSize: 9, color: COLORS.muted, marginBottom: 3, textAlign: "right" },
  dateValue: { color: COLORS.text, fontFamily: "Helvetica-Bold" },
  table: {
    marginTop: 30,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    overflow: "hidden",
  },
  tableHead: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  th: { fontSize: 8, fontFamily: "Helvetica-Bold", color: COLORS.muted, textTransform: "uppercase" },
  td: { fontSize: 10, color: COLORS.text },
  colDesc: { flex: 3 },
  colCycle: { flex: 1.4 },
  colPeriod: { flex: 2 },
  colAmount: { flex: 1.2, textAlign: "right" },
  totals: {
    marginTop: 16,
    alignSelf: "flex-end",
    width: 220,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  totalsLabel: { fontSize: 10, color: COLORS.muted },
  totalsValue: { fontSize: 10, color: COLORS.text },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  grandTotalLabel: { fontSize: 12, fontFamily: "Helvetica-Bold", color: COLORS.text },
  grandTotalValue: { fontSize: 12, fontFamily: "Helvetica-Bold", color: COLORS.primary },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5, marginTop: 1 },
  statusText: { fontSize: 9, fontFamily: "Helvetica-Bold" },
  footer: {
    position: "absolute",
    bottom: 32,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  footerText: { fontSize: 8, color: COLORS.light, textAlign: "center", lineHeight: 1.5 },
});

const InvoiceDocument = ({
  invoice,
  company = billingCompany,
  billedTo = billingProfile,
}: InvoiceDocumentProps) => {
  const status = STATUS_CONFIG[invoice.status];

  return (
    <Document title={`Invoice ${invoice.invoiceNo}`}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src={logo.src} style={styles.logo} />
          <View style={styles.headerRight}>
            <Text style={styles.invoiceTitle}>INVOICE</Text>
            <Text style={styles.invoiceNo}>{invoice.invoiceNo}</Text>
            <View style={styles.statusPill}>
              <View style={[styles.statusDot, { backgroundColor: status.dot }]} />
              <Text style={[styles.statusText, { color: status.dot }]}>
                {status.label}
              </Text>
            </View>
          </View>
        </View>

        {/* Billed from / to + dates */}
        <View style={styles.metaRow}>
          <View style={styles.metaBlock}>
            <Text style={styles.label}>From</Text>
            <Text style={styles.entityName}>{company.name}</Text>
            {company.addressLines.map((line) => (
              <Text key={line} style={styles.entityLine}>
                {line}
              </Text>
            ))}
            <Text style={styles.entityLine}>{company.email}</Text>
          </View>

          <View style={[styles.metaBlock, { alignItems: "flex-end" }]}>
            <Text style={styles.label}>Billed To</Text>
            <Text style={styles.entityName}>{billedTo.name}</Text>
            {billedTo.addressLines.map((line) => (
              <Text key={line} style={[styles.entityLine, { textAlign: "right" }]}>
                {line}
              </Text>
            ))}
            <Text style={[styles.entityLine, { textAlign: "right" }]}>
              {billedTo.email}
            </Text>
          </View>
        </View>

        {/* Dates */}
        <View style={[styles.datesBlock, { marginTop: 20 }]}>
          <Text style={styles.dateLine}>
            Issue date: <Text style={styles.dateValue}>{formatDate(invoice.purchaseDate)}</Text>
          </Text>
          <Text style={styles.dateLine}>
            Period end: <Text style={styles.dateValue}>{formatDate(invoice.endDate)}</Text>
          </Text>
        </View>

        {/* Line items */}
        <View style={styles.table}>
          <View style={styles.tableHead}>
            <Text style={[styles.th, styles.colDesc]}>Description</Text>
            <Text style={[styles.th, styles.colCycle]}>Cycle</Text>
            <Text style={[styles.th, styles.colPeriod]}>Period</Text>
            <Text style={[styles.th, styles.colAmount]}>Amount</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={[styles.td, styles.colDesc]}>{invoice.planName}</Text>
            <Text style={[styles.td, styles.colCycle, { textTransform: "capitalize" }]}>
              {invoice.cycle}
            </Text>
            <Text style={[styles.td, styles.colPeriod]}>
              {formatDate(invoice.purchaseDate)} - {formatDate(invoice.endDate)}
            </Text>
            <Text style={[styles.td, styles.colAmount]}>
              {formatCurrency(invoice.amount)}
            </Text>
          </View>
        </View>

        {/* Totals */}
        <View style={styles.totals}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Subtotal</Text>
            <Text style={styles.totalsValue}>{formatCurrency(invoice.amount)}</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Tax</Text>
            <Text style={styles.totalsValue}>{formatCurrency(0)}</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>{formatCurrency(invoice.amount)}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>
            Thank you for your business. This invoice was generated by{" "}
            {company.name}.
          </Text>
          <Text style={styles.footerText}>
            Questions? Contact {company.email}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default InvoiceDocument;
