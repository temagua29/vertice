'use strict';

const menu = document.querySelector('#mobile-menu');
const desktop = window.matchMedia('(min-width: 901px)');

desktop.addEventListener('change', event => {
  if (event.matches && menu.open) menu.close();
});

menu.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => {
    menu.close();
    const section = document.getElementById(link.hash.slice(1));
    requestAnimationFrame(() => section?.focus({ preventScroll: true }));
  });
});

document.querySelectorAll('button[aria-controls]').forEach(trigger => {
  const dialog = document.getElementById(trigger.getAttribute('aria-controls'));
  const frame = dialog.querySelector('.gallery-image');
  const slides = dialog.querySelector('template')?.content.querySelectorAll('img');
  const counter = dialog.querySelector('[role="status"]');
  let index = 0;

  function showSlide(step) {
    index = (index + step + slides.length) % slides.length;
    frame.replaceChildren(slides[index].cloneNode());
    counter.textContent = `Imagem ${index + 1} de ${slides.length}`;
  }

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    if (slides) {
      index = 0;
      showSlide(0);
    }
    dialog.showModal();
    if (trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'true');
  });

  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    frame?.replaceChildren();
    if (trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');
  });

  if (slides) {
    dialog.querySelectorAll('[data-slide]').forEach(button => {
      button.addEventListener('click', () => showSlide(Number(button.dataset.slide)));
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        showSlide(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
  }
});

const form = document.querySelector('.contact-form');
const status = form.querySelector('[role="status"]');
const messages = {
  nome: 'Informe seu nome.',
  email: 'Informe um e-mail válido.',
  tipo: 'Selecione um tipo de projeto.',
  mensagem: 'Escreva uma mensagem sobre o projeto.',
};

function setError(control, message) {
  const id = `${control.name}-erro`;
  document.getElementById(id)?.remove();
  control.setAttribute('aria-invalid', String(Boolean(message)));

  if (message) {
    const error = document.createElement('p');
    error.id = id;
    error.className = 'field-error';
    error.textContent = message;
    control.setAttribute('aria-describedby', id);
    control.after(error);
  } else {
    control.removeAttribute('aria-describedby');
  }
}

form.addEventListener('input', event => {
  status.textContent = '';
  const control = event.target;
  if (control.getAttribute('aria-invalid') === 'true' && control.value.trim() && control.validity.valid) {
    setError(control, '');
  }
});

form.addEventListener('submit', event => {
  event.preventDefault();
  status.textContent = '';
  let firstInvalid;

  for (const [name, message] of Object.entries(messages)) {
    const control = form.elements.namedItem(name);
    const valid = Boolean(control.value.trim()) && control.validity.valid;
    setError(control, valid ? '' : message);
    if (!valid) firstInvalid ??= control;
  }

  if (firstInvalid) {
    firstInvalid.focus();
  } else {
    form.reset();
    status.textContent = 'Simulação concluída. Nenhuma mensagem foi enviada.';
  }
});
