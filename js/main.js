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
  function triggerEnquire(targetId, subject, message) {
    var target = document.getElementById(targetId);
    var form = target ? target.querySelector('#enquiryForm, form') : null;

    if (!target || !form) {
      // Fallback: no on-page form found, so behave like a plain email link.
      window.location.href = 'mailto:projects@newwayprojects.co.za?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
      return;
    }

    form.setAttribute('action', 'mailto:projects@newwayprojects.co.za?subject=' + encodeURIComponent(subject));
    var messageField = form.querySelector('[name="message"]');
    if (messageField) { messageField.value = message; }
    trackClick('enquiry_start', subject);
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { if (messageField) { messageField.focus(); } }, 450);
  }

  document.querySelectorAll('.js-enquire').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var targetId = (btn.getAttribute('href') || '').replace('#', '');
      var subject = btn.getAttribute('data-subject') || 'Website Enquiry';
      var message = btn.getAttribute('data-message') || '';
      triggerEnquire(targetId, subject, message);
    });
  });

  // Request / order picker ("More Services" section) — a visitor chooses one of
  // the services available on the request page (newwayprojects.co.za/request)
  // and either continues straight to the real, secure order system (paid or
  // quote-based offers) or into our own on-page enquiry form (services that have
  // no direct order link yet, e.g. no price has been set). Nothing here invents a
  // new backend — it hands off to the same systems every other order/ask button
  // on this site already uses.
  var requestInputs = document.querySelectorAll('input[name="requestService"]');
  var requestDetail = document.getElementById('requestDetail');
  var continueBtn = document.getElementById('requestContinueBtn');
  if (requestInputs.length && requestDetail && continueBtn) {
    requestInputs.forEach(function (input) {
      input.addEventListener('change', function () {
        var option = input.closest('.request-option');
        var title = option.querySelector('.request-option-title').textContent;
        var price = input.getAttribute('data-price') || '';
        var desc = input.getAttribute('data-desc') || '';
        var mode = input.getAttribute('data-mode');

        requestDetail.innerHTML = '<span class="request-detail-title">' + title + ' — ' + price + '</span><p>' + desc + '</p>';
        continueBtn.removeAttribute('aria-disabled');

        if (mode === 'order') {
          continueBtn.setAttribute('href', 'https://www.newwayprojects.co.za/order?offer=' + input.value);
          continueBtn.textContent = 'Continue to secure checkout';
          continueBtn.setAttribute('target', '_blank');
          continueBtn.dataset.mode = 'order';
        } else {
          continueBtn.setAttribute('href', '#contact');
          continueBtn.textContent = 'Continue — ask by email';
          continueBtn.removeAttribute('target');
          continueBtn.dataset.mode = 'enquire';
          continueBtn.dataset.subject = input.getAttribute('data-subject') || (title + ' Enquiry');
          continueBtn.dataset.message = input.getAttribute('data-message') || ('Hi, I\'d like to find out about ' + title + '.');
        }
        trackClick('service_select', title);
      });
    });

    continueBtn.addEventListener('click', function (e) {
      if (continueBtn.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        return;
      }
      if (continueBtn.dataset.mode === 'enquire') {
        e.preventDefault();
        triggerEnquire('contact', continueBtn.dataset.subject, continueBtn.dataset.message);
      } else {
        trackClick('request_continue', continueBtn.getAttribute('href'));
      }
    });
  }

  // Submit the enquiry form directly (no email app, no page reload). Falls back to
  // a normal form POST — which still works without JS, just with a redirect — if
  // fetch isn't available or the request fails outright.
  document.querySelectorAll('#enquiryForm').forEach(function (form) {
    var statusEl = form.querySelector('.form-status');
    var submitBtn = form.querySelector('button[type="submit"]');
    var btnDefaultText = submitBtn ? submitBtn.textContent : '';

    if (!window.fetch) { return; } // no fetch: let the form submit normally

    form.addEventListener('submit', function (e) {
      var messageField = form.querySelector('[name="message"]');
      trackClick('enquiry_submit', messageField ? messageField.value.slice(0, 60) : 'enquiry');

      e.preventDefault();
      var action = form.getAttribute('action');
      var ajaxEndpoint = action.replace('https://formsubmit.co/', 'https://formsubmit.co/ajax/');

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
      if (statusEl) { statusEl.className = 'form-status is-pending'; statusEl.textContent = 'Sending your message…'; }

      fetch(ajaxEndpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      })
        .then(function (res) { if (!res.ok) { throw new Error('send failed'); } return res.json(); })
        .then(function () {
          form.reset();
          if (statusEl) { statusEl.className = 'form-status is-success'; statusEl.textContent = "Thanks — your message is in. We'll reply within 24 hours."; }
        })
        .catch(function () {
          if (statusEl) {
            statusEl.className = 'form-status is-error';
            statusEl.textContent = "That didn't go through. Please WhatsApp us on 072 728 5062, or email projects@newwayprojects.co.za directly.";
          }
        })
        .finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = btnDefaultText; }
        });
    });
  });
});
