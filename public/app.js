const form = {
  button: document.getElementById("btn"),
  url: document.getElementById("url"),
  code: document.getElementById("codigo"),
  result: document.getElementById("resultado"),
  tableBody: document.querySelector("#tabela tbody"),
};

function setResult(kind, message, link) {
  form.result.className = `resultado resultado-${kind}`;
  form.result.replaceChildren();

  const text = document.createElement("span");
  text.textContent = message;
  form.result.append(text);

  if (link) {
    const anchor = document.createElement("a");
    anchor.href = link;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.textContent = link;
    form.result.append(anchor);
  }
}

function renderRows(urls) {
  form.tableBody.replaceChildren();
  if (urls.length === 0) {
    const row = form.tableBody.insertRow();
    const cell = row.insertCell();
    cell.colSpan = 3;
    cell.textContent = "Nenhuma URL cadastrada.";
    return;
  }

  for (const item of urls) {
    const row = form.tableBody.insertRow();
    const codeCell = row.insertCell();
    const link = document.createElement("a");
    link.href = `/${encodeURIComponent(item.code)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.code;
    codeCell.append(link);

    const urlCell = row.insertCell();
    urlCell.textContent = item.originalUrl;
    urlCell.title = item.originalUrl;

    const accessCell = row.insertCell();
    accessCell.style.textAlign = "center";
    accessCell.textContent = String(item.accessCount);
  }
}

async function loadUrls() {
  try {
    const response = await fetch("/api/urls");
    if (!response.ok) throw new Error("could not load URLs");
    renderRows(await response.json());
  } catch (error) {
    console.error(error);
    form.tableBody.replaceChildren();
  }
}

form.button.addEventListener("click", async () => {
  const originalUrl = form.url.value.trim();
  const customCode = form.code.value.trim();
  if (!originalUrl) {
    setResult("error", "Informe uma URL.");
    return;
  }

  try {
    form.button.disabled = true;
    const response = await fetch("/api/shorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        originalUrl,
        ...(customCode ? { code: customCode } : {}),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setResult("error", data.error ?? "Não foi possível encurtar a URL.");
      return;
    }

    const shortUrl = `${location.origin}/${data.code}`;
    setResult("success", "URL curta criada.", shortUrl);
    form.url.value = "";
    form.code.value = "";
    await loadUrls();
  } catch (error) {
    console.error(error);
    setResult("error", "Erro de conexão com o servidor.");
  } finally {
    form.button.disabled = false;
  }
});

loadUrls();
