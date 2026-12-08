export function download(payload, name, type) {
  const url = URL.createObjectURL(new Blob([payload], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function downloadReport(value) {
  download(JSON.stringify(value, null, 2), 'mains-trace-report.json', 'application/json');
}
