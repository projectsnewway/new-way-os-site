// ---------------------------------------------------------------------------
// "Services you can order today" — edit this list to add, remove, re-price or
// re-link a service. Nothing else in this file needs to change.
// ---------------------------------------------------------------------------
var SERVICES_TODAY = [
  {
    slug: 'cv-writing',
    name: 'CV Writing',
    line: 'A professionally written CV tailored to the role you want.',
    price: 'R128',
    url: 'https://www.newwayprojects.co.za/request?service=cv-writing',
    featured: true
  },
  {
    slug: 'business-profile',
    name: 'Business Profile',
    line: 'A complete, ready-to-use company profile document.',
    price: 'R270',
    url: 'https://www.newwayprojects.co.za/request?service=business-profile'
  },
  {
    slug: 'poster-flyer-design',
    name: 'Poster / Flyer Design',
    line: 'Promotional artwork for a launch, event, or offer.',
    price: 'R188',
    url: 'https://www.newwayprojects.co.za/request?service=poster-flyer-design'
  },
  {
    slug: 'website-design',
    name: 'Website Design',
    line: 'A website built around your business and your customers.',
    price: 'R563',
    url: 'https://www.newwayprojects.co.za/request?service=website-design'
  },
  {
    slug: 'business-plan',
    name: 'Business Plan',
    line: 'A structured plan covering strategy, market and finances.',
    price: 'R525',
    url: 'https://www.newwayprojects.co.za/request?service=business-plan'
  },
  {
    slug: 'marketing-plan',
    name: 'Marketing Plan',
    line: 'A plan for reaching customers and growing revenue.',
    price: 'R608',
    url: 'https://www.newwayprojects.co.za/request?service=marketing-plan'
  }
];

var SERVICES_TODAY_OTHER_URL = 'https://www.newwayprojects.co.za/request?service=other';

// ---------------------------------------------------------------------------
// Render. Reads #servicesTodayRoot and fills it from the list above.
// ---------------------------------------------------------------------------
(function () {
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function cardHTML(service) {
    var isFeatured = !!service.featured;
    return (
      '<a class="' + (isFeatured ? 'service-today-featured' : 'service-today-card') + '" href="' +
      escapeHtml(service.url) + '">' +
      (isFeatured ? '<span class="service-today-badge">Featured</span>' : '') +
      '<h3>' + escapeHtml(service.name) + '</h3>' +
      '<p class="service-today-line">' + escapeHtml(service.line) + '</p>' +
      '<div class="service-today-meta">' +
      '<span class="service-today-price">' + escapeHtml(service.price) + '</span>' +
      '<span class="service-today-turnaround">Ready in 3 hours</span>' +
      '</div>' +
      '<span class="btn ' + (isFeatured ? 'btn-gold' : 'btn-outline') + '">Start</span>' +
      '</a>'
    );
  }

  document.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('servicesTodayRoot');
    if (!root) { return; }

    var featured = SERVICES_TODAY.filter(function (s) { return s.featured; });
    var rest = SERVICES_TODAY.filter(function (s) { return !s.featured; });

    var html = featured.map(cardHTML).join('');
    html += '<div class="services-today-grid">' + rest.map(cardHTML).join('') + '</div>';
    root.innerHTML = html;

    var otherLink = document.getElementById('servicesTodayOtherLink');
    if (otherLink) { otherLink.setAttribute('href', SERVICES_TODAY_OTHER_URL); }
  });
})();
