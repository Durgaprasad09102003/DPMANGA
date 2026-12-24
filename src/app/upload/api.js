export async function request(path, method = "GET", body) {
  const json = body && !(body instanceof FormData);
  const response = await fetch("/api/" + path, {
    method,
    headers: json ? { "Content-Type": "application/json" } : {},
    body: json ? JSON.stringify(body) : body,
  });
  if (response.status === 401 && path !== "session") window.location.reload();
  const data = await response.json().catch(() => ({
    error: "Request failed. Check the file size and try again.",
  }));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

export async function uploadPdf(form, onProgress) {
  const file = form.get("pdfFile");
  // The browser sends the PDF directly to B2. Next.js only receives its temporary key.
  form.delete("pdfFile");
  if (!file?.size) return;
  if ((await file.slice(0, 5).text()) !== "%PDF-")
    throw new Error("Select a valid PDF file.");
  const { url, key } = await request("upload", "POST", { size: file.size });
  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", "application/pdf");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(
            new Error("B2 upload failed. Check bucket permissions and retry."),
          );
    xhr.onerror = () =>
      reject(
        new Error(
          "B2 upload failed. Check your connection and the bucket CORS policy.",
        ),
      );
    xhr.send(file);
  });
  form.set("pendingPdf", key);
}
