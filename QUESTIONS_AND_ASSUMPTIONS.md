# Questions & Assumptions — Invoice Checker

## Questions I would ask the council

1. Which invoice formats arrive most — PDF, scans, Word documents, or email text? Should all of them be supported, or only the most common two?
2. Which fields are mandatory before payment: vendor, invoice number, date, subtotal, tax, total? What about line items and purchase order numbers?
3. How should duplicates be defined — same invoice number only, or vendor + invoice number + total together? What about the same invoice sent again with a corrected total?
4. Where is payment history stored, and can the tool check against it directly instead of keeping its own list?
5. Should the approved-invoices list be shared by the whole accounts team, so one clerk's approval blocks another clerk's duplicate?
6. What should happen with credit notes, partial payments, and invoices in other currencies?
7. Which tax types must be supported — GST, VAT, sales tax — and at what rates?
8. Who can override a red verdict, and should overrides be recorded with name, date, and reason?
9. How long should invoice data be kept, and are there privacy or audit rules for storing it?
10. What accuracy is acceptable from OCR on poor scans, and at what point should the tool ask for a human instead of guessing?

## Assumptions I made

Where answers were missing, I assumed the following and carried on:

- **Country and currency:** The brief named no country or currency, so I assumed Indian suppliers, rupee amounts, and GST. The tax pattern also accepts VAT. Amount patterns support ₹, £, and $; other currencies such as € and labels such as "Sales Tax" are not extracted yet, and there is no currency conversion.
- **File formats:** PDF, Word `.docx`, image scans, and text files can all be allowed as invoice input. Old `.doc` files prompt the clerk to re-save as `.docx`.
- **Mandatory fields:** Vendor, invoice number, issue date, subtotal, tax, and total are extracted. A missing invoice number blocks approval, because without it the duplicate check cannot run. A missing total also blocks approval.
- **Never guess:** Missing values are shown blank / NOT FOUND, never invented. Blocking with a clear reason is safer than approving a guessed value.
- **Editable fields:** A clerk may correct a blank or wrongly-read field before approval, under "Edit fields if blank or incorrect". The tool re-runs all checks, including the duplicate check, on the corrected values, so editing cannot bypass safety checks.
- **Duplicate definition:** Same vendor + invoice number + total means possible duplicate. The registry is stored in the browser in this version; in production it would be the council's payment-history database, shared by the team.
- **Maths check:** Subtotal + tax must equal total within 2 paise, allowing small rounding differences.
- **Privacy:** Invoices are read in the clerk's browser only; nothing is uploaded to a server. This is safe for a demo and avoids API keys, but a production version would need proper access control and audit logs.
- **Sample invoices:** Built-in samples (clean, wrong total, no invoice number) are included so a reviewer or new clerk can see green and red cases in one click, without needing a real invoice file. Real work uses uploads.
- **Scope:** Line-items extraction is deferred as a known limit. Header fields, totals, trust checks, duplicate guard, and editable correction were prioritised because they directly prevent the paid-twice mistake.
