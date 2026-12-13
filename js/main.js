document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('siteNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // Click tracking — fires an event to Google tag (gtag/dataLayer) and Meta pixel
  // (fbq) if and only if those are actually installed (see the placeholder block
  // in <head> for adding real Google tag / Meta pixel IDs). Safe no-op until then.
  function trackClick(eventName, label) {
    try {
      if (window.dataLayer) {
        window.dataLayer.push({ event: eventName, label: label });
      }
      if (typeof fbq === 'function') {
        fbq('trackCustom', eventName, { label: label });
      }
    } catch (e) { /* tracking must never block the click-through */ }
  }

  // WhatsApp click tracking — fires "whatsapp_click" for any remaining wa.me link
  // (the floating chat button, footer numbers, "Chat on WhatsApp", etc.)
  document.querySelectorAll('a[href*="wa.me"]').forEach(function (link) {
    link.addEventListener('click', function () {
      var label = link.getAttribute('data-wa-label') || link.textContent.trim().slice(0, 60) || 'whatsapp';
      trackClick('whatsapp_click', label);
    });
  });

  // "Ask by email" / "Enquire" / "Book" buttons — instead of opening the visitor's
  // email app directly, these scroll down to the on-page enquiry form (#contact on
  // the homepage, #enquire on every other page) and pre-fill the subject and
  // starting message, so people write their request right here on the site. The
  // email app only opens once they actually click "Send Message" on that form —
  // same as it always has for a mailto-based form, since this is a static site
  // with no backend of its own to send mail without the visitor's own mail app.
  document.querySelectorAll('.js-enquire').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var targetId = (btn.getAttribute('href') || '').replace('#', '');
      var target = document.getElementById(targetId);
      var form = target ? target.querySelector('#enquiryForm, form') : null;
      var subject = btn.getAttribute('data-subject') || 'Website Enquiry';
      var message = btn.getAttribute('data-message') || '';

      if (!target || !form) {
        // Fallback: no on-page form found, so behave like a plain email link.
        e.preventDefault();
        window.location.href = 'mailto:projects@newwayprojects.co.za?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
        return;
      }

      e.preventDefault();
      form.setAttribute('action', 'mailto:projects@newwayprojects.co.za?subject=' + encodeURIComponent(subject));
      var messageField = form.querySelector('[name="message"]');
      if (messageField) { messageField.value = message; }
      trackClick('enquiry_start', subject);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { if (messageField) { messageField.focus(); } }, 450);
    });
  });

  // Track the moment someone actually sends the enquiry form (hands off to their
  // email app), separate from just starting one via a button above.
  document.querySelectorAll('#enquiryForm').forEach(function (form) {
    form.addEventListener('submit', function () {
      var messageField = form.querySelector('[name="message"]');
      trackClick('enquiry_submit', messageField ? messageField.value.slice(0, 60) : 'enquiry');
    });
  });
});
