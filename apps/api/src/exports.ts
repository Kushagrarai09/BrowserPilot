export function toCsv(rows:Record<string,unknown>[]) {
  if(!rows.length) return "";
  const headers=[...new Set(rows.flatMap(row=>Object.keys(row)))];
  const escape=(value:unknown)=>'"'+String(value??"").replace(/"/g,'""')+'"';
  return [headers.map(escape).join(","),...rows.map(row=>headers.map(h=>escape(row[h])).join(","))].join("\n");
}
