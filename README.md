# The Invoice That Almost Got Paid: Aishwarya

## The problem, in my words

A city council accounts team receives hundreds of supplier invoices every week as PDFs and scans. Staff retype them into the payment system by hand, and mistakes slip through. Last month one invoice was paid twice.

The clerk does not need another form to fill. The clerk needs a tool that reads the invoice, shows the extracted fields clearly, and gives a trustworthy answer to one question: is this safe to approve, or does it need a human look? My tool answers that with a green or red verdict and plain reasons, and it remembers approved invoices so the same invoice cannot be paid twice.

My design principle is: **AI reads, rules decide.** OCR and file readers turn invoices into text, but the final verdict comes from simple validation checks that anyone can understand and explain.

## Questions I asked (and the answers), and questions I'd still ask

Questions I would ask the council:

1. Which invoice formats arrive most — PDF, scans, Word documents, or email text?
2. Which fields are mandatory before payment: vendor, invoice number, date, totals, tax?
3. How should duplicates be defined — same invoice number only, or vendor + number + total?
4. Where is payment history stored, and can the tool check against it directly?
5. What should happen with credit notes, partial payments, and invoices in other currencies?
6. Who can override a red verdict, and should overrides be recorded?
7. Should the approved-invoices list be shared by the whole team?

Where answers were missing, I stated assumptions below and carried on.

## Assumptions I made

- The brief named no country or currency, so I assumed Indian suppliers, rupee amounts, and GST. The tax pattern also accepts VAT.
- Word documents can be allowed as invoice input. Modern `.docx` files are read directly; old `.doc` files prompt the clerk to re-save as `.docx`.
- A missing invoice number blocks approval, because without it the duplicate check cannot run. Blocking with a reason is safer than guessing.
- Missing values are shown blank / NOT FOUND, never invented.
- A clerk may correct a blank or wrongly-read field before approval. The tool re-runs all checks, including the duplicate check, on the corrected values, so editing cannot bypass safety checks.
- In this version the duplicate registry is stored in the browser. In production it would be the council's payment-history database, shared by the team.
- Built-in sample invoices are included so a reviewer or new clerk can see green and red cases in one click, without needing a real invoice file.

## What I built and how to run it

**Live tool:** https://chikky20.github.io/invoice-checker/

**Repository:** https://github.com/Chikky20/invoice-checker

Invoice Checker is a browser-only web tool with three cards:

1. **Add an invoice** — upload a PDF, Word `.docx`, image scan, or `.txt` file, paste invoice text, or click a built-in sample: clean invoice, wrong total, or no invoice number.
2. **Extracted fields & verdict** — vendor, invoice number, issue date, subtotal, tax, and total, with a green `SAFE TO APPROVE` or red `DO NOT APPROVE YET` verdict and reasons. Under the sub-heading **"Edit fields if blank or incorrect"**, extracted values are shown in editable boxes with constant headings. If a value is blank or read wrong, the clerk corrects it and clicks **Check again**; all checks re-run with the corrected values.
3. **Approved invoices** — history of approved invoices with count and Clear history, so an approved invoice cannot be paid twice.

How reading works: text files are read directly, `.docx` files with Mammoth, PDFs with PDF.js (text layer first, OCR fallback for scanned PDFs), and images with Tesseract OCR. Everything runs in the browser — invoices never leave the clerk's computer and no API key is needed.

The four trust checks are: invoice number present, total present, subtotal + tax equals total, and not a duplicate of an already approved invoice (fingerprint: vendor + invoice number + total).

To run locally: download the repository, open `index.html` in a browser, and click a sample or upload an invoice. No installation or server is needed.

Known limits:

- No line-items extraction yet; header fields and totals only.
- Verdict is green or red only; no amber "needs a human look" state yet.
- Only the first page of a PDF is read.
- Duplicate registry is per-browser storage, not a shared team database.
- Old binary `.doc` files are not read directly; re-save as `.docx`.
- Amount patterns support ₹, £, and $ with GST/VAT labels; other currencies such as € and labels such as "Sales Tax" are not extracted yet, and there is no currency conversion.

## How I checked it works

I tested 11 cases, including messy ones. Full detail is in `VERIFICATION.md`:

1. Clean invoice — green, total 11800.
2. Same invoice approved, then read again — red duplicate, still blocked after refresh.
3. Image scan OCR — fields extracted, green.
4. PDF upload — fields extracted, verdict shown automatically.
5. Wrong total (40000 + 7200 GST, total shown 50000) — red, expected 47200.
6. Missing invoice number — red, duplicate check cannot run.
7. Word `.docx` invoice — green.
8. Sample buttons — clean green, wrong total red, no number red.
9. Approved history panel — approve shows in history, duplicate blocked, clear works.
10. No-number sample, type invoice number in blank editable box, Check again — red becomes green.
11. Wrong-total sample, correct Total box to 47200, Check again — red becomes green.

Bugs my testing found and fixed: "Total" matching inside "Subtotal"; PDF hidden by the file-type filter; duplicated PDF code breaking the script; a script version missing the Read/verdict code. Each fix was re-tested with the exact failing case.

## How I used AI tools

I used an AI assistant as a step-by-step guide, not to hand me a finished tool. I asked it to break the work into small steps and explain why each step exists. I typed, saved, ran, and tested the code myself, sent screenshots and pasted code when something failed, and made the design decisions: rupees/GST, Word support, sample buttons, history panel, editable fields, and what to leave as known limits. AI also helped draft these documents, prepare sample invoices, and prepare demo explanations. I am responsible for every line submitted, and I can explain how the tool works: AI reads, rules decide.

## What I'd do next with more time

- Extract line items and check them against the subtotal.
- Add an amber "Needs a human look" verdict for uncertain OCR reads.
- Read all pages of a PDF, not only the first.
- Connect the duplicate check to a real payment-history database shared by the team.
- Support more currencies and tax labels, with currency shown beside amounts.
- Record who approved or overrode each invoice, with date and reason.

