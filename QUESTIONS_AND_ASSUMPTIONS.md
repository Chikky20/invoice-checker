# Questions & Assumptions — Aishwarya

## Questions I would ask the council

1. Which invoice formats do suppliers actually send: text PDFs, scanned
   PDFs, Word documents (.doc/.docx), photos, or all of these?
2. Where does payment history live today, so a duplicate check can search
   real past payments instead of only this browser?
3. What should happen when the tool is unsure: block approval, or warn and
   let a senior clerk override with a reason?
4. Which fields must be correct before payment, and which are only for
   reporting?
5. Are amounts always in one currency and one tax system?
6. How are credit notes, part-payments, and corrected invoices handled?
   They can look like duplicates but are not.
7. Who is allowed to approve, and should approvals be audit-logged?
8. Should the approved-invoices list be shared across the whole team, so
   one clerk's approval blocks another clerk paying the same invoice?

I did not get answers during the challenge, so I made the assumptions below
and designed the tool so each one is easy to change later.

## Assumptions I made

- Indian suppliers, INR amounts, and GST, because the brief named no country
  or currency. The tax pattern also accepts VAT.
- Word document invoices may also be sent by suppliers, so doc files should
  be allowed as invoice input, not only PDF, scans, and text. The tool reads
  .docx directly; the old .doc format asks the clerk to re-save as .docx.
- Invoices stay on the clerk's computer. Everything runs in the browser, so
  no invoice data is sent to a server and no API key is needed.
- A duplicate means the same vendor, invoice number, and total. Approved
  invoices are recorded in browser localStorage and shown in the history
  panel; in production this would be the council's payment-history database.
- A missing invoice number blocks approval, because without it the duplicate
  check cannot run.
- PDFs are read from their text layer first, with OCR as a fallback for
  scanned PDFs.
- When extraction is unsure, showing NOT FOUND and blocking approval is
  safer than guessing a value.
- Built-in sample invoices are included so a new clerk (or a reviewer) can
  see a clean, wrong-total, and missing-number case in one click each,
  without needing a real supplier file.