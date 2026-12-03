(() => {
  const list = document.querySelector('#homework-list');
  const message = document.querySelector('#homework-message');
  const dateFormat = new Intl.DateTimeFormat('ru-RU', {dateStyle:'long', timeZone:'UTC'});
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = value;
    return node;
  };
  fetch('homework-data.json', {cache:'no-cache'}).then(response => {
    if (!response.ok) throw new Error('Homework request failed');
    return response.json();
  }).then(data => {
    if (!Array.isArray(data)) throw new Error('Invalid homework data');
    const due = data.filter(x => x && typeof x.subject === 'string' &&
      typeof x.task === 'string' && typeof x.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(x.date) && Number.isFinite(Date.parse(x.date)))
      .sort((a,b) => a.date.localeCompare(b.date) ||
        String(a.time || '99:99').localeCompare(String(b.time || '99:99')));
    message.hidden = due.length > 0;
    message.textContent = 'Пока нет подтверждённых домашних заданий с дедлайном.';
    for (const x of due) {
      const row = document.createElement('li');
      const time = typeof x.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.time) ? x.time : '';
      const deadline = el('time','homework-date',dateFormat.format(new Date(x.date)) + (time ? ', ' + time + ' МСК' : ''));
      deadline.dateTime = x.date + (time ? 'T' + time + ':00+03:00' : '');
      row.append(el('span','eyebrow',x.subject),el('h3','',x.task),deadline);
      list.append(row);
    }
  }).catch(() => {
    message.textContent = 'Не удалось загрузить список. Обновите страницу чуть позже.';
  });
})();
