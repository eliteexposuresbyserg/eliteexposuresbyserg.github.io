const form = document.querySelector('form');
if (form) {
  const type = form.elements.type;
  const category = new URLSearchParams(location.search).get('type');
  if (!type.value && [...type.options].some(option => option.value === category)) {
    type.value = category;
  }
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  form.elements.date.min = date.toISOString().slice(0, 10);
  const status = form.querySelector('[role=status]');
  const send = form.querySelector('button');
  const summary = form.querySelector('#errors');
  const fields = [...form.querySelectorAll('[required]')];
  const errors = new Map();
  form.noValidate = true;

  function validate(field) {
    const error = document.getElementById(field.name + '-error');
    let message = '';
    if (!field.value.trim()) message = 'Fill out this field.';
    else if (field.validity.typeMismatch) message = 'Enter a valid email address.';
    else if (field.validity.rangeUnderflow) message = 'Choose today or a future date.';
    else if (!field.validity.valid) message = field.validationMessage;

    if (message) {
      errors.set(field, field.labels[0].firstChild.textContent);
      field.setAttribute('aria-invalid', 'true');
    } else {
      errors.delete(field);
      field.removeAttribute('aria-invalid');
    }
    error.textContent = message;
    summary.textContent = errors.size ? 'Please check the highlighted fields. ' + [...errors.values()].join(', ') + '.' : '';
    return !message;
  }

  for (const field of fields) {
    const error = document.createElement('span');
    error.id = field.name + '-error';
    error.className = 'field-error';
    field.setAttribute('aria-describedby', error.id);
    field.after(error);
    field.onblur = () => validate(field);
    field.oninput = () => {
      if (errors.has(field)) validate(field);
      status.textContent = '';
    };
  }

  const copy = form.querySelector('#copy');
  const manual = form.querySelector('#manual');
  const address = document.querySelector('.email').href;
  const instructions = form.querySelector('#instructions');
  let online = false;

  function requestText() {
    return fields.map(field =>
      field.labels[0].firstChild.textContent + ': ' + field.value.trim()
    ).join('\r\n');
  }

  form.addEventListener('input', () => {
    manual.hidden = true;
    status.textContent = '';
  });

  function firstInvalid() {
    return fields.filter(field => !validate(field))[0];
  }

  copy.onclick = async () => {
    const invalid = firstInvalid();
    if (invalid) return invalid.focus();
    const details = requestText();
    try {
      await navigator.clipboard.writeText(details);
      status.textContent = 'Copied. Paste the details into an email and send it to the studio.';
    } catch {
      manual.hidden = false;
      const text = manual.querySelector('textarea');
      text.value = details;
      text.select();
      status.textContent = 'Copy the selected text and email it to the studio.';
    }
  };

  form.onsubmit = async event => {
    event.preventDefault();
    const invalid = firstInvalid();
    if (invalid) return invalid.focus();
    if (send.disabled) return;
    if (!online) {
      const draft = address + '?subject=Elite%20Exposures%20shoot%20request&body=' +
        encodeURIComponent(requestText());
      if (draft.length > 1900) {
        manual.hidden = false;
        manual.querySelector('textarea').value = requestText();
        status.textContent = 'Your request is long. Copy it into an email to avoid losing details.';
        return;
      }
      status.textContent = 'Send the draft from your email app. If it didn’t open, choose Copy request and email the studio directly.';
      const link = document.createElement('a');
      link.href = draft;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.append(link);
      link.click();
      link.remove();
      return;
    }
    const body = JSON.stringify({...Object.fromEntries(new FormData(form)), package: ''});
    send.disabled = true;
    status.textContent = 'Sending request…';
    try {
      const response = await fetch('/inquiry', {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body
      });
      const result = await response.json();
      if (response.ok && result.sent === true) {
        form.reset();
        status.textContent = 'Request sent. Your date still requires approval.';
      } else {
        status.textContent = result.error || 'Unable to send. Please email the studio directly.';
      }
    } catch {
      status.textContent = 'Delivery could not be verified. Please contact the studio by email.';
    } finally {
      send.disabled = false;
    }
  };

  async function checkDelivery() {
    if (form.dataset.delivery === 'server') {
      try {
        const response = await fetch('/inquiry', {cache: 'no-store'});
        online = response.ok && (await response.json()).ready === true;
      } catch {
        online = false;
      }
    }
    if (online) {
      instructions.hidden = true;
      send.textContent = 'Send request';
      send.classList.add('full');
    } else {
      copy.hidden = false;
    }
    send.disabled = false;
  }
  checkDelivery();
}
