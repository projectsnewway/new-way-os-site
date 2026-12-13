document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('siteNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // WhatsApp click tracking — fires a "whatsapp_click" event to Google tag (gtag/dataLayer)
  // and Meta pixel (fbq) if and only if those are actually installed (see the placeholder
  // block in <head> for adding real Google tag / Meta pixel IDs). Safe no-op until then.
  var waLinks = document.querySelectorAll('a[href*="wa.me"]');
  waLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      var label = link.getAttribute('data-wa-label') || link.textContent.trim().slice(0, 60) || 'whatsapp';
      try {
        if (window.dataLayer) {
          window.dataLayer.push({ event: 'whatsapp_click', whatsapp_label: label });
        }
        if (typeof fbq === 'function') {
          fbq('trackCustom', 'WhatsAppClick', { label: label });
        }
      } catch (e) { /* tracking must never block the click-through */ }
    });
  });
});
