(function () {
  'use strict';
  var params = new URLSearchParams(location.search);

  // Topic chips on the home and contact pages
  var chips = Array.prototype.slice.call(document.querySelectorAll('.topic'));
  function setTopic(t) {
    var chosen = chips.filter(function (c) { return c.dataset.t === t; })[0];
    if (!chosen) return;
    chips.forEach(function (c) {
      var on = c === chosen;
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
      c.style.background = on ? '#24346E' : c.dataset.bg;
      c.style.color = on ? '#FBF6EC' : '#24346E';
    });
    document.getElementById('f-topic').value = t;
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { setTopic(c.dataset.t); }); });
  setTopic(params.get('topic'));

  // Role cards on the careers page
  var role = document.getElementById('f-role');
  document.querySelectorAll('[data-role]').forEach(function (a) {
    a.addEventListener('click', function () { role.value = a.dataset.role; });
  });

  document.querySelectorAll('form[data-api]').forEach(function (form) {
    var status = form.querySelector('.ostatus');
    var button = form.querySelector('button[type=submit]');

    function showErrors(errors) {
      var first = null;
      form.querySelectorAll('.err').forEach(function (p) {
        var name = p.id.replace('e-', '');
        var input = form.elements[name];
        p.textContent = errors[name] || '';
        if (errors[name]) {
          input.setAttribute('aria-invalid', 'true');
          first = first || input;
        } else {
          input.removeAttribute('aria-invalid');
        }
      });
      if (first) first.focus();
    }

    // If the server cannot take it, offer an email with everything already typed in.
    function offerEmail(message, data) {
      var body = Object.keys(data).filter(function (k) { return data[k]; })
        .map(function (k) { return k + ': ' + data[k]; }).join('\n');
      var a = document.createElement('a');
      a.href = 'mailto:connect.olico.in@gmail.com?subject=' +
        encodeURIComponent('Website: ' + (data.topic || data.role)) + '&body=' + encodeURIComponent(body);
      a.textContent = 'Send it by email instead';
      status.textContent = message + ' ';
      status.appendChild(a);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var label = button.textContent;
      button.disabled = true;
      button.textContent = 'Sending…';
      status.textContent = '';
      showErrors({});

      fetch(form.dataset.api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        return res.json().then(function (out) {
          if (res.ok) {
            var done = document.createElement('div');
            done.className = 'othanks';
            done.tabIndex = -1;
            done.setAttribute('role', 'status');
            done.textContent = form.dataset.thanks;
            form.replaceWith(done);
            done.focus();
          } else if (out.errors) {
            showErrors(out.errors);
          } else {
            offerEmail(out.error, data);
          }
        });
      }).catch(function () {
        offerEmail('One last step: this opens your email with everything filled in.', data);
      }).finally(function () {
        button.disabled = false;
        button.textContent = label;
      });
    });
  });
})();
