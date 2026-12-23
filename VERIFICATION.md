# Verification Log — Invoice Checker

How I checked the tool works. Each test was run in the browser with the sample invoices and files described. A test passes only when the verdict and reasons on screen match the expected result.

| # | Test invoice / action | Expected result | Actual result | Pass? |
|---|---|---|---|---|
| 1 | Clean invoice text: Hyderabad Office Supplies Pvt Ltd, INV-2026-6001, subtotal ₹10,000, GST ₹1,800, total ₹11,800 | Fields extracted, green SAFE TO APPROVE | Green, total 11800 | Pass |
| 2 | Approve test 1, then read the same invoice again (also after page refresh) | Red DO NOT APPROVE YET, possible duplicate | Red duplicate, still blocked after refresh | Pass |
| 3 | Image scan invoice (PNG): INV-2026-2048, subtotal ₹50,000, GST ₹9,000, total ₹59,000 | OCR extracts fields, green verdict | OCR extracted vendor, number and total 59000, green | Pass |
| 4 | PDF invoice upload: sample-invoice-text.pdf, INV-2026-4096, total ₹11,800 | Fields extracted, verdict shown automatically | Verdict shown automatically, green | Pass |
| 5 | Wrong total: subtotal ₹40,000, GST ₹7,200, total shown ₹50,000 (correct total ₹47,200) | Red, total does not match, difference ₹2,800 | Red with mismatch reason | Pass |
| 6 | Missing invoice number: correct maths ₹10,000 + ₹1,800 = ₹11,800, no invoice number line | Red, invoice number missing, duplicate check cannot run | Red with missing-number reason | Pass |
| 7 | Word document invoice: sample-invoice.docx, INV-2026-7001, subtotal ₹20,000, GST ₹3,600, total ₹23,600 | Fields extracted from .docx, green verdict | Green, total 23600 | Pass |
| 8 | Built-in sample buttons: Clean invoice / Wrong total / No invoice number | Green / red / red in one click each, no file needed | Green and both reds shown correctly | Pass |
| 9 | Approved invoices history: approve clean invoice, read it again, then Clear history | History shows 1 approved invoice, duplicate blocked red, clear empties history | History, duplicate block and clear all worked | Pass |
| 10 | Editable fields: No-invoice-number sample, type INV-2026-9001 in the blank Invoice number box, click Check again | Red becomes green SAFE TO APPROVE after correction | Green after Check again | Pass |
| 11 | Editable fields: Wrong-total sample, correct Total box from 50000 to 47200, click Check again | Red becomes green SAFE TO APPROVE after correction | Green after Check again | Pass |

## Messy cases included

- Wrong total that would overpay by ₹2,800 if approved (test 5).
- Missing invoice number with correct maths — still blocked, because duplicate check cannot run (test 6).
- Same invoice submitted twice (tests 2 and 9).
- Scanned/image invoice that needs OCR instead of clean text (test 3).
- Blank and incorrect extracted values corrected by the clerk, with all checks re-run (tests 10 and 11).

## What the tool got wrong, and how I checked it

1. **Total matched inside Subtotal.** Searching for "Total" found the "total" inside "Subtotal", so total showed the subtotal value. My clean-invoice test exposed it. Fixed with a word-boundary pattern and re-tested the same invoice.
2. **PDF invisible in file picker.** The file input's allowed-types list excluded PDFs, so the sample PDF could not even be selected. Fixed by adding `.pdf` (later `.docx`) to the list, saving, and hard-refreshing.
3. **PDF code pasted twice.** The PDF handler was duplicated inside itself with missing closing braces, so the whole script stopped with a syntax error. Fixed with one clean handler and re-tested PDF upload.
4. **Missing Read/verdict code.** One version of `app.js` contained only the file-upload handler, so PDF text filled the box but no verdict appeared and no error showed. Comparing the file contents revealed the missing section; restoring the complete script fixed it.
5. **Sample PDF with "Rs." amounts showed null totals.** The amount pattern accepts ₹, £, and $ but not the letters "Rs.", so subtotal/tax/total were not extracted. Importantly, the tool still blocked safely in red and never guessed. The sample was corrected to plain numbers and re-tested.

## How checking was done

- Every feature was tested immediately after adding it, with the exact case that should pass and at least one case that should fail.
- After each bug fix, the exact failing case was re-run before moving on.
- The live GitHub Pages link was opened and tested with the sample buttons and a real file upload, not only the local copy.
- Expected results above were written from the invoice numbers themselves (for example 40000 + 7200 = 47200, not 50000), not copied from the tool's output.