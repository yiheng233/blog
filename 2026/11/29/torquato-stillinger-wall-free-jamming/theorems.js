(async function () {
  const field = document.querySelector('#catalog-query');
  const status = document.querySelector('#catalog-status');
  const list = document.querySelector('#catalog-list');
  const more = document.querySelector('#catalog-more');
  try {
    const result = await fetch('theorems.json');
    if (!result.ok) throw new Error('index');
    const {rows, aliases} = await result.json();
    field.value = new URLSearchParams(location.search).get('q') || '';
    let matches = [], shown = 0;
    function append() {
      for (const [module, name, line, signature] of matches.slice(shown, shown + 50)) {
        const item = document.createElement('details');
        const heading = document.createElement('summary');
        heading.textContent = name;
        const origin = document.createElement('p');
        origin.textContent = line ? module + '.lean，第 ' + line + ' 行' : module + '.lean';
        item.append(heading, origin);
        if (signature) {
          const code = document.createElement('pre');
          code.textContent = signature;
          item.append(code);
        }
        list.append(item);
      }
      shown = Math.min(matches.length, shown + 50);
      status.textContent = '共 ' + matches.length.toLocaleString() + ' 条，已显示 ' + shown.toLocaleString() + ' 条。';
      more.hidden = shown >= matches.length;
    }
    function search() {
      const raw = field.value.trim();
      const q = raw.toLowerCase();
      const alternate = aliases[raw] || [];
      matches = rows.filter(r => r[0].toLowerCase().includes(q) || r[1].toLowerCase().includes(q) || alternate.includes(r[0]));
      list.replaceChildren();
      shown = 0;
      append();
    }
    field.addEventListener('input', search);
    more.addEventListener('click', append);
    search();
  } catch {
    status.textContent = '未能载入索引，可下载上方的完整声明清单。';
  }
})();
