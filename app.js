// Invoice Checker — app.js
// AI reads, rules decide.

let current = null;

function money(text, label) {
  const pattern = new RegExp("\\b" + label + "\\s*:?\\s*[£$₹]?\\s*([0-9][0-9,]*\\.?[0-9]*)", "i");
  const match = text.match(pattern);
  if (!match) return null;
  return parseFloat(match[1].replace(/,/g, ""));
}

function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function fieldRow(label, id, value) {
  return `<p class="field-row"><label for="${id}">${label}:</label>` +
    `<input id="${id}" class="field-input" value="${esc(value)}" placeholder="Blank — type correct value"></p>`;
}

function showResult(data) {
  const problems = [];
  if (!data.invoiceNumber) problems.push("Invoice number missing — duplicate check cannot run");
  if (data.total === null || isNaN(data.total)) problems.push("Total missing");
  if (data.subtotal !== null && data.tax !== null && data.total !== null &&
      Math.abs((data.subtotal + data.tax) - data.total) > 0.02) {
    problems.push(`Total does not match: subtotal + tax = ${(data.subtotal + data.tax).toFixed(2)}, invoice total = ${data.total.toFixed(2)}`);
  }
  const registry = JSON.parse(localStorage.getItem("invoices") || "[]");
  const fingerprint = (data.vendor + "|" + data.invoiceNumber + "|" + data.total).toLowerCase();
  if (data.invoiceNumber && registry.includes(fingerprint)) {
    problems.push("Possible duplicate — this invoice was already recorded");
  }
  current = { ...data, problems, fingerprint };
  const verdict = problems.length === 0
    ? `<p style="color:green"><strong>SAFE TO APPROVE</strong></p>`
    : `<p style="color:red"><strong>DO NOT APPROVE YET</strong></p><ul>` +
      problems.map(p => `<li style="color:red">${p}</li>`).join("") + `</ul>`;
  document.getElementById("result").innerHTML =
    fieldRow("Vendor", "f-vendor", data.vendor) +
    fieldRow("Invoice number", "f-number", data.invoiceNumber || "") +
    fieldRow("Issue date", "f-date", data.issueDate || "") +
    fieldRow("Subtotal", "f-subtotal", data.subtotal ?? "") +
    fieldRow("Tax", "f-tax", data.tax ?? "") +
    fieldRow("Total", "f-total", data.total ?? "") +
    verdict;
}

function readInvoice() {
  const text = document.getElementById("invoice-text").value;
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const vendor = lines[0] || "";
  const numberMatch = text.match(/Invoice\s*(?:No|Number|#)\s*:?\s*([A-Za-z0-9\-\/]+)/i);
  const dateMatch = text.match(/(?:Issue Date|Invoice Date|Date)\s*:?\s*([0-9]{1,2}\s+[A-Za-z]{3,9}\s+[0-9]{4}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/i);
  showResult({
    vendor,
    invoiceNumber: numberMatch ? numberMatch[1] : "",
    issueDate: dateMatch ? dateMatch[1] : "",
    subtotal: money(text, "Subtotal"),
    tax: money(text, "(?:GST|VAT)(?:\\s*\\(\\d+%\\))?"),
    total: money(text, "Total(?:\\s+Due)?")
  });
  document.getElementById("approve-status").textContent = "";
}

document.getElementById("read-btn").addEventListener("click", readInvoice);

document.getElementById("recheck-btn").addEventListener("click", () => {
  const num = id => {
    const v = document.getElementById(id).value.replace(/,/g, "").trim();
    return v === "" ? null : parseFloat(v);
  };
  showResult({
    vendor: document.getElementById("f-vendor").value.trim(),
    invoiceNumber: document.getElementById("f-number").value.trim(),
    issueDate: document.getElementById("f-date").value.trim(),
    subtotal: num("f-subtotal"),
    tax: num("f-tax"),
    total: num("f-total")
  });
  document.getElementById("approve-status").textContent = "Checked again with edited values.";
});

document.getElementById("approve-btn").addEventListener("click", () => {
  const status = document.getElementById("approve-status");
  if (!current) { status.textContent = "Read an invoice first."; return; }
  if (current.problems.length > 0) { status.textContent = "Cannot approve — fix the problems above first."; return; }
  const registry = JSON.parse(localStorage.getItem("invoices") || "[]");
  registry.push(current.fingerprint);
  localStorage.setItem("invoices", JSON.stringify(registry));
  status.textContent = "Approved and recorded.";
  renderHistory();
});

function renderHistory() {
  const registry = JSON.parse(localStorage.getItem("invoices") || "[]");
  const box = document.getElementById("history");
  if (registry.length === 0) { box.innerHTML = `<p class="empty">No invoices approved yet.</p>`; return; }
  box.innerHTML = `<p class="count">${registry.length} approved invoice(s)</p>` + registry.map(fp => {
    const [vendor, number, total] = fp.split("|");
    return `<div class="row"><span>${esc(vendor)}</span><span>${esc(number)}</span><span>₹${esc(total)}</span></div>`;
  }).join("");
}

document.getElementById("clear-btn").addEventListener("click", () => {
  localStorage.removeItem("invoices");
  renderHistory();
});
renderHistory();

const samples = {
  clean: `Hyderabad Office Supplies Pvt Ltd\nInvoice No: INV-2026-8001\nIssue Date: 22 Dec 2026\nSubtotal: ₹10,000.00\nGST (18%): ₹1,800.00\nTotal Due: ₹11,800.00`,
  wrong: `Hyderabad Office Supplies Pvt Ltd\nInvoice No: INV-2026-8002\nIssue Date: 22 Dec 2026\nSubtotal: ₹40,000.00\nGST (18%): ₹7,200.00\nTotal Due: ₹50,000.00`,
  missing: `Hyderabad Office Supplies Pvt Ltd\nIssue Date: 22 Dec 2026\nSubtotal: ₹10,000.00\nGST (18%): ₹1,800.00\nTotal Due: ₹11,800.00`
};
document.querySelectorAll(".sample-btn[data-sample]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById("invoice-text").value = samples[btn.dataset.sample];
    document.getElementById("file-status").textContent = "";
    readInvoice();
  });
});

document.getElementById("file-input").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const status = document.getElementById("file-status");
  const name = file.name.toLowerCase();
  status.textContent = "Reading " + file.name + " ...";
  try {
    let text = "";
    if (name.endsWith(".docx")) {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      text = result.value;
    } else if (name.endsWith(".doc")) {
      status.textContent = "Old .doc format is not supported — please save as .docx and try again.";
      return;
    } else if (name.endsWith(".txt")) {
      text = await file.text();
    } else if (name.endsWith(".pdf")) {
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      const page = await pdf.getPage(1);
      const content = await page.getTextContent();
      text = content.items.map(item => item.str).join("\n");
      if (text.trim().length < 20) {
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
        const ocr = await Tesseract.recognize(canvas, "eng");
        text = ocr.data.text;
      }
    } else if (file.type.startsWith("image/")) {
      const ocr = await Tesseract.recognize(file, "eng");
      text = ocr.data.text;
    } else {
      status.textContent = "Unsupported file type.";
      return;
    }
    document.getElementById("invoice-text").value = text;
    status.textContent = "Read " + file.name;
    readInvoice();
  } catch (err) {
    status.textContent = "Could not read this file: " + err.message;
  }
});