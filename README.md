# The Invoice That Almost Got Paid: Aishwarya

## The problem, in my words

A council accounts team receives hundreds of supplier invoices as PDFs and
scans and retypes them by hand. Retyping is slow, and one invoice was paid
twice. The clerk does not mainly need faster typing; they need to know which
invoices are safe to approve and which need a human look, and they need the
tool to stop a duplicate before it is paid again. So I built a small web
tool that reads an invoice, extracts the key fields, checks them with simple
rules, and gives a clear verdict with reasons. My design line was: AI reads,
rules decide. OCR only turns pictures into text; the verdict comes from
deterministic checks a clerk can understand.

## Questions I asked (and the answers), and questions I'd still ask

Questions I would ask the council:

- Which invoice formats do suppliers actually send: text PDFs, scanned
  PDFs, Word documents, photos, or all of these?
- Where does payment history live today, so a duplicate check can search
  real past payments instead of only this browser?
- What should happen when the tool is unsure: block approval, or warn and
  let a senior clerk override with a reason?
- Which fields must be correct before payment, and which are only for
  reporting?
- Are amounts always in one currency and one tax system?

I did not get answers during the challenge, so I recorded my assumptions
below instead of guessing silently.

## Assumptions I made

- Indian suppliers, INR amounts, and GST, because the brief named no country
  or currency. The tax pattern also accepts VAT.
- Word document invoices may also be sent by suppliers, so I assumed doc
  files should be allowed as invoice input, not only PDF, scans, and text.
  The tool reads .docx directly; the old .doc format asks the clerk to
  re-save the file as .docx and try again.
- Invoices stay on the clerk's computer. Everything runs in the browser, so
  no invoice data is sent to a server and no API key is needed.
- A duplicate means the same vendor, invoice number, and total. Approved
  invoices are recorded in browser localStorage; in production this would
  be the council's payment-history database.
- A missing invoice number blocks approval, because without it the duplicate
  check cannot run.
- PDFs are read from their text layer first, with OCR as a fallback for
  scanned PDFs.

## What I built and how to run it
Live tool: https://chikky20.github.io/invoice-checker/
A small web tool (index.html + styles.css + app.js) with three cards:
add an invoice, extracted fields with a green/red verdict banner, and an
approved-invoices history panel. Built-in sample buttons (clean invoice,
wrong total, no invoice number) let anyone test it in one click.

The clerk uploads a .txt, PDF, .docx, or image invoice, or pastes invoice
text. The tool extracts vendor, invoice number, issue date, subtotal, tax,
and total, then checks: invoice number present, total present, subtotal +
tax equals total, and not already recorded. It shows green SAFE TO APPROVE
or red DO NOT APPROVE YET with the reasons. Approve and record stores the
invoice fingerprint so the same invoice is blocked next time, and the
history panel lists every approved invoice with a Clear history option.
PDF reading uses PDF.js, Word .docx reading uses Mammoth, and image and
scanned-PDF OCR uses Tesseract.js, all loaded from a CDN.

To run: open index.html in a browser. No build step and no server needed.
An internet connection is needed once for the PDF.js, Mammoth, and
Tesseract.js libraries.

Known limits: line items are not extracted yet; extracted fields are shown
but not editable in place (the clerk can correct the text box and re-read);
the verdict is green or red with no amber "needs a human look" state; only
the first page of a PDF is read; old .doc files must be re-saved as .docx;
the duplicate registry is per-browser.

## How I checked it works

See VERIFICATION.md. I tested 9 cases: a clean invoice, the same invoice
approved and read again (duplicate blocked, even after refresh), an image
read by OCR, a PDF upload, a wrong-total invoice (blocked with the maths
reason), an invoice with no invoice number (blocked), a Word .docx upload,
the built-in sample buttons, and the approved-history panel. Testing also
found real bugs, recorded in the log: Total matching inside Subtotal, a
duplicated PDF handler breaking app.js, and a missing Read handler that
filled the text box but showed no verdict.

## How I used AI tools

I used Muse as a step-by-step guide. I asked it to break the build into
small steps and not build it for me, so I typed, ran, and tested each step
myself: page, extraction, trust checks, duplicate guard, image OCR, PDF
support, Word .docx support, verification log, styling, sample buttons,
the history panel, and this README. AI helped me debug the bugs in the
verification log, including reading browser console screenshots with me.
The full chat transcript is included with my submission.

## What I'd do next with more time

- Extract line items and check they add up to the subtotal.
- Make extracted fields editable, with checks re-running as the clerk types.
- Add an amber "Needs a human look" verdict for uncertain OCR instead of
  only green/red.
- Read all pages of multi-page PDFs.
- Connect the duplicate check to a real payment-history database, with an
  override that requires a reason and is audit-logged.

## Demo: <link to a 3–5 minute video>

To be added.
