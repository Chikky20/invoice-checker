# Verification Log — Aishwarya

How I checked the tool works. Each test was run in the browser by hand and
the actual result recorded honestly, including failures.

| # | Test invoice | Expected | Actual | Pass? |
|---|--------------|----------|--------|-------|
| 1 | Clean invoice INV-2026-6001, total ₹11,800 | Green SAFE TO APPROVE, total 11800 | Green SAFE TO APPROVE, total 11800 | Yes |
| 2 | Same invoice approved, then read again | Red duplicate warning, even after refresh | Red duplicate blocked, even after refresh | Yes |
| 3 | Image invoice INV-2026-2048, total ₹59,000 (OCR) | Fields extracted by OCR | OCR extracted vendor, number, total 59000 | Yes |
| 4 | PDF upload sample-invoice-text.pdf | Fields extracted, verdict shown automatically | Fields extracted, green verdict automatically | Yes |
| 5 | Wrong total INV-2026-5001: subtotal ₹40,000 + GST ₹7,200, total due ₹50,000 | Red, maths mismatch reason | Red DO NOT APPROVE YET with mismatch reason | Yes |
| 6 | Invoice with no invoice number, correct maths | Red, invoice number missing | Red DO NOT APPROVE YET, number missing | Yes |
| 7 | Word .docx upload INV-2026-7001, total ₹23,600 | Fields extracted, green verdict automatically | Green SAFE TO APPROVE, total 23600, date 21 Dec 2026 | Yes |
| 8 | Built-in sample buttons: clean / wrong total / no number | Green, red, red in one click each | Clean green, wrong total red, no number red | Yes |
| 9 | Approved-history panel: approve clean sample, read it again | Invoice listed in history, second read blocked as duplicate | Listed in history panel, duplicate blocked red | Yes |

## Bugs found while testing

1. **Total matched inside Subtotal.** Searching for "Total" found the
   "total" inside "Subtotal", so the total showed the subtotal value.
   Fixed with a word boundary (`\b`) in the money pattern.
2. **PDF handler pasted twice.** The file-upload code was duplicated, one
   copy inside the other, with missing closing braces. The syntax error
   stopped the whole app.js. Fixed by replacing it with one clean handler.
3. **Missing Read handler.** app.js contained only the file-upload code;
   the Read/verdict/Approve code was missing, so PDF text filled the box
   but no verdict appeared and no console error showed. Fixed by restoring
   the complete app.js.
4. **PDF invisible in file picker.** The file input's accept list did not
   include .pdf, so PDFs could not be selected. Fixed by adding .pdf
   (and later .docx) to the accept list.