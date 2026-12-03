// Corrections are marked as they are typed. Without this script the form still works.
const form = document.querySelector('[data-form]');
if (form !== null) {
  const save = form.querySelector('[data-save]');

  const controls = (field) => [...field.querySelectorAll('[name]')];
  const values = (field) =>
    controls(field)
      .filter((control) => control.type !== 'checkbox' || control.checked)
      .map((control) => control.value.trim())
      .filter(Boolean);
  const text = (list) => JSON.stringify([...list].sort());
  const received = (field) => JSON.parse(field.querySelector('[data-received]').dataset.received);
  const start = new Map([...form.querySelectorAll('[data-edit]')].map((field) => [field, text(values(field))]));

  const refresh = () => {
    let touched = false;
    for (const [field, opened] of start) {
      const now = text(values(field));
      const changed = now !== text(received(field).map((value) => value.trim()));
      const was = field.querySelector('.was');
      field.classList.toggle('changed', changed);
      was.hidden = !changed;
      was.querySelector('[data-restore]').hidden = false;
      touched ||= now !== opened;
    }
    save.hidden = !touched;
  };

  const tick = (field, code, on) => {
    const box = controls(field).find((control) => control.value === code);
    if (box !== undefined) box.checked = on;
  };

  form.addEventListener('input', refresh);
  form.addEventListener('click', (event) => {
    const button = event.target.closest('[data-restore]');
    if (button === null) return;

    const field = button.closest('[data-edit]');
    const back = received(field);
    for (const control of controls(field)) {
      if (control.type === 'checkbox') control.checked = back.includes(control.value);
      else control.value = back[0] ?? '';
    }
    refresh();
    controls(field)[0]?.focus();
  });

  form.querySelector('[data-add-country]')?.addEventListener('change', (event) => {
    const select = event.target;
    const { value, selectedOptions } = select;
    if (value === '') return;

    const field = select.closest('[data-edit]');
    if (controls(field).some((control) => control.value === value)) {
      tick(field, value, true);
    } else {
      const pill = document.createElement('label');
      pill.className = 'pill';
      const box = Object.assign(document.createElement('input'), { type: 'checkbox', name: 'countries', value, checked: true });
      const flag = Object.assign(document.createElement('img'), { src: selectedOptions[0].dataset.flag, alt: '', width: 22, height: 22 });
      pill.append(box, flag, selectedOptions[0].textContent);
      select.before(pill);
    }
    select.value = '';
    refresh();
  });

  // Enter in a field must not send the contribution by accident.
  form.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.matches('input:not([type="checkbox"]):not([type="radio"])')) event.preventDefault();
  });

  refresh();
}
