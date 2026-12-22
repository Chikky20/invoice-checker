let current = null;

function money(text, label) {
  const pattern = new RegExp("\\b" + label + "\\s*[:]?\\s*[£$₹]?\\s*([0-9,]+(?:\\.[0-9]{1,2})?)", "i");
  const match = text.match(pattern);
  return match ? parseFloat(match[1].replace(/,/g, "")) : null;
}

document.getElementById("read-btn").addEventListener("click", function () {
  const text = document.getElementById("invoice-text").value;
  const lines = text.split("\n").map(line => line.trim()).filter(Boolean);
  const vendor = lines[0] || "";
  const invMatch = text.match(/Invoice\s*(?:No|Number|#)\s*[:#]?\s*([A-Za-z0-9-]+)/i);
  const invoiceNumber = invMatch ? invMatch[1] : null;
  const dateMatch = text.match(/(?:Issue\s*Date|Invoice\s*Date|Date)\s*[:#]?\s*([0-9]{1,2}[\s\/-][A-Za-z]{3,9}[\s\/-][0-9]{4}|[0-9]{1,2}[\/-][0-9]{1,2}[\/-][0-9]{2,4})/i);
  const issueDate = dateMatch ? dateMatch[1] : null;
  const subtotal = money(text, "Subtotal");
  const tax = money(text, "(?:GST|VAT)(?:\\s*\\(\\d+%\\))?");
  const total = money(text, "Total(?:\\s+Due)?");

  const problems = [];
  if (!invoiceNumber) problems.push("Invoice number missing — duplicate check cannot run");
  if (total === null) problems.push("Total missing");
  if (subtotal !== null && tax !== null && total !== null && Math.abs(subtotal + tax - total) > 0.02) {
    problems.push("Subtotal + tax = " + (subtotal + tax).toFixed(2) + " but total says " + total.toFixed(2));
  }

  const fingerprint = (vendor + "|" + invoiceNumber + "|" + total).toLowerCase();
  const registry = JSON.parse(localStorage.getItem("invoices") || "[]");
  if (invoiceNumber && registry.includes(fingerprint)) {
    problems.push("Possible duplicate — this invoice was already recorded");
  }
  current = { fingerprint, problems };

  const verdict = problems.length === 0
    ? '<p style="color:green"><strong>SAFE TO APPROVE</strong></p>'
    : '<p style="color:red"><strong>DO NOT APPROVE YET</strong></p><ul>' + problems.map(p => "<li>" + p + "</li>").join("") + "</ul>";

  document.getElementById("result").innerHTML =
    "<p>Vendor: " + vendor + "</p>" +
    "<p>Invoice number: " + (invoiceNumber || "NOT FOUND") + "</p>" + 
    "<p>Issue date: " + (issueDate || "NOT FOUND") + "</p>" +
    "<p>Subtotal: " + subtotal + "</p>" +
    "<p>Tax: " + tax + "</p>" +
    "<p>Total: " + total + "</p>" +
    verdict;
});

document.getElementById("approve-btn").addEventListener("click", function () {
  const status = document.getElementById("approve-status");
  if (!current) { status.textContent = "Read an invoice first."; return; }
  if (current.problems.length > 0) { status.textContent = "Cannot approve — fix the problems above."; return; }
  const registry = JSON.parse(localStorage.getItem("invoices") || "[]");
  registry.push(current.fingerprint);
  localStorage.setItem("invoices", JSON.stringify(registry));
  status.textContent = "Approved and recorded.";
  renderHistory();
});

document.getElementById("file-input").addEventListener("change", async function (event) {
  const file = event.target.files[0];
  if (!file) return;
  const status = document.getElementById("file-status");
  const name = file.name.toLowerCase();
  let text = "";

  if (name.endsWith(".pdf")) {
    status.textContent = "Reading PDF...";
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const data = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    const page = await pdf.getPage(1);
    const content = await page.getTextContent();
    text = content.items.map(item => item.str).join("\n");

    if (text.trim().length < 20) {
      status.textContent = "Scanned PDF — running OCR...";
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      const result = await Tesseract.recognize(canvas, "eng");
      text = result.data.text;
    }
  } else if (name.endsWith(".docx")) {
  status.textContent = "Reading Word document...";
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  text = result.value;
} else if (name.endsWith(".doc")) {
  status.textContent = "Old .doc format is not supported — please save as .docx and try again.";
  return;
} else if (name.endsWith(".txt")) {
    text = await file.text();
  } else {
    status.textContent = "Reading image with OCR, please wait...";
    const result = await Tesseract.recognize(file, "eng");
    text = result.data.text;
  }

  document.getElementById("invoice-text").value = text;
  status.textContent = "Read " + file.name;
  document.getElementById("read-btn").click();
});
const samples = {
  clean: [
    "Hyderabad Office Supplies Pvt Ltd",
    "Invoice No: INV-2026-8001",
    "Issue Date: 22 Dec 2026",
    "Subtotal: ₹10,000.00",
    "GST (18%): ₹1,800.00",
    "Total Due: ₹11,800.00"
  ].join("\n"),
  wrong: [
    "Hyderabad Office Supplies Pvt Ltd",
    "Invoice No: INV-2026-8002",
    "Issue Date: 22 Dec 2026",
    "Subtotal: ₹40,000.00",
    "GST (18%): ₹7,200.00",
    "Total Due: ₹50,000.00"
  ].join("\n"),
  missing: [
    "Hyderabad Office Supplies Pvt Ltd",
    "Issue Date: 22 Dec 2026",
    "Subtotal: ₹10,000.00",
    "GST (18%): ₹1,800.00",
    "Total Due: ₹11,800.00"
  ].join("\n")
};

document.querySelectorAll(".sample-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document.getElementById("invoice-text").value = samples[btn.dataset.sample];
    document.getElementById("file-status").textContent = "";
    document.getElementById("read-btn").click();
  });
});
function renderHistory() {
  const registry = JSON.parse(localStorage.getItem("invoices") || "[]");
  const box = document.getElementById("history");
  if (registry.length === 0) {
    box.innerHTML = '<p class="empty">No invoices approved yet.</p>';
    return;
  }
  let html = '<p class="count">' + registry.length + ' invoice(s) recorded</p>';
  registry.forEach(function (fingerprint) {
    const parts = fingerprint.split("|");
    html += '<div class="row"><span>' + parts[0] + '</span><span>' +
      parts[1] + '</span><strong>₹' + parts[2] + '</strong></div>';
  });
  box.innerHTML = html;
}

document.getElementById("clear-btn").addEventListener("click", function () {
  localStorage.removeItem("invoices");
  renderHistory();
});

renderHistory();