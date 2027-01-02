(function () {
  const fileInput = document.getElementById("fileInput");
  const processBtn = document.getElementById("processBtn");
  const copyBtn = document.getElementById("copyBtn");
  const exportBtn = document.getElementById("exportBtn");
  const table = document.getElementById("dataTable");
  const previewList = document.getElementById("previewList");
  const statusText = document.getElementById("statusText");
  const errorCount = document.getElementById("errorCount");
  const spinner = document.getElementById("spinner");
  let columns = [];
  let rows = [];
  let zoom = 1;

  function setZoom(next) {
    zoom = Math.max(0.5, Math.min(3, next));
    previewList.querySelectorAll("img").forEach(img => img.style.transform = `scale(${zoom})`);
  }

  document.getElementById("zoomIn").addEventListener("click", () => setZoom(zoom + 0.25));
  document.getElementById("zoomOut").addEventListener("click", () => setZoom(zoom - 0.25));

  function render() {
    table.innerHTML = "";
    if (!columns.length) return;
    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    columns.forEach(column => {
      const th = document.createElement("th");
      th.textContent = column;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    rows.forEach((row, rowIndex) => {
      const tr = document.createElement("tr");
      columns.forEach((column, columnIndex) => {
        const td = document.createElement("td");
        const input = document.createElement("input");
        input.value = row[column] ?? "";
        input.dataset.row = rowIndex;
        input.dataset.column = column;
        input.addEventListener("change", async event => {
          rows[rowIndex][column] = event.target.value;
          await validateRows();
        });
        td.appendChild(input);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
  }

  async function validateRows() {
    if (!rows.length) return;
    const response = await fetch("/api/validate", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({rows})
    });
    const data = await response.json();
    let bad = 0;
    document.querySelectorAll("#dataTable tbody tr").forEach((tr, rowIndex) => {
      const result = data.validation[rowIndex];
      tr.querySelectorAll("td").forEach(td => td.classList.remove("invalid"));
      if (!result.valid) {
        bad++;
        tr.querySelectorAll("td").forEach(td => td.classList.add("invalid"));
        tr.title = result.errors.join("; ");
      }
    });
    errorCount.textContent = `${bad} baris bermasalah`;
  }

  processBtn.addEventListener("click", async () => {
    if (!fileInput.files.length) {
      alert("Pilih minimal satu foto KK");
      return;
    }
    if (fileInput.files.length > 3) {
      alert("Maksimal 3 KK");
      return;
    }
    const form = new FormData();
    Array.from(fileInput.files).forEach(file => form.append("files", file));
    form.append("mode", document.getElementById("modeSelect").value);
    form.append("provider", document.getElementById("providerSelect").value);
    spinner.classList.add("show");
    processBtn.disabled = true;
    try {
      const response = await fetch("/api/process", {method:"POST", body:form});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Gagal memproses");
      columns = data.columns;
      rows = data.rows;
      render();
      previewList.innerHTML = "";
      data.previews.forEach((preview, index) => {
        const card = document.createElement("div");
        card.className = "preview-card";
        const img = document.createElement("img");
        img.src = `data:image/jpeg;base64,${preview}`;
        img.alt = `Pratinjau KK ${index + 1}`;
        card.appendChild(img);
        previewList.appendChild(card);
      });
      statusText.textContent = `${rows.length} anggota dari ${data.previews.length} KK`;
      await validateRows();
    } catch (error) {
      statusText.textContent = error.message;
    } finally {
      spinner.classList.remove("show");
      processBtn.disabled = false;
    }
  });

  copyBtn.addEventListener("click", async () => {
    if (!rows.length) return;
    const response = await fetch("/api/export", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({rows, format:"tsv"})
    });
    const data = await response.json();
    await navigator.clipboard.writeText(data.tsv);
    statusText.textContent = "TSV disalin ke clipboard";
  });

  exportBtn.addEventListener("click", async () => {
    if (!rows.length) return;
    const response = await fetch("/api/export", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({rows, format:"xlsx"})
    });
    if (!response.ok) {
      alert("Gagal mengekspor XLSX");
      return;
    }
    const blob = await response.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "data-kk.xlsx";
    link.click();
    URL.revokeObjectURL(link.href);
  });
})();
