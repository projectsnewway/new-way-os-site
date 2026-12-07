document.addEventListener('DOMContentLoaded', function () {
  var container = document.getElementById('updatesList');
  var empty = document.getElementById('updatesEmpty');
  if (!container) return;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formatDate(iso) {
    if (!iso) return '';
    var parts = iso.split('-');
    if (parts.length !== 3) return iso;
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var m = parseInt(parts[1], 10) - 1;
    return (months[m] || parts[1]) + ' ' + parseInt(parts[2], 10) + ', ' + parts[0];
  }

  function render(items) {
    if (!items || !items.length) return; // keep the "no updates yet" message visible
    items = items.slice().sort(function (a, b) {
      return (b.date || '').localeCompare(a.date || '');
    });
    container.innerHTML = items.map(function (u) {
      return '<div class="update-item">' +
        '<div class="update-date">' + escapeHtml(formatDate(u.date)) + '</div>' +
        '<h3>' + escapeHtml(u.title || '') + '</h3>' +
        '<p>' + escapeHtml(u.body || '') + '</p>' +
        '</div>';
    }).join('');
    if (empty) empty.style.display = 'none';
  }

  fetch('data/updates.json', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(render)
    .catch(function () { /* keep default empty-state message on any error */ });
});
