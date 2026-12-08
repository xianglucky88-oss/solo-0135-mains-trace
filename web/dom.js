export const get = id => document.getElementById(id);

export function rows(target, records) {
  const children = records.map(record => {
    const row = document.createElement('tr');
    for (const value of record) {
      const cell = document.createElement('td');
      cell.textContent = value ?? '—';
      row.append(cell);
    }
    return row;
  });
  target.replaceChildren(...children);
}
