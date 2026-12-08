'use strict';

(() => {
  const form = document.querySelector('.consulta-form');
  const {assunto, duvida, nome, email, empresa} = form.elements;
  const campos = [assunto, duvida, nome, email];
  const dica = form.querySelector('#consulta-dica');
  const dicaInicial = dica.textContent;
  const count = form.querySelector('.field-count');
  const submit = form.querySelector('.consulta-submit');
  const status = form.querySelector('.consulta-status');
  const emailLink = form.querySelector('.consulta-mailto');
  const success = document.querySelector('.consulta-success');
  const endpoint = (form.dataset.endpoint || form.getAttribute('action') || '').trim();
  const submitLabel = endpoint ? 'Enviar consulta' : 'Preparar consulta por e-mail';
  let sending = false;

  function errorFor(field) {
    if (!field.value.trim()) {
      return {assunto: 'Escolha o assunto da consulta.', duvida: 'Escreva sua pergunta.', nome: 'Informe seu nome.', email: 'Informe um e-mail para retorno.'}[field.name];
    }
    if (field === nome && field.value.trim().length < 2) return 'Informe seu nome com pelo menos dois caracteres.';
    if (field.validity.typeMismatch) return 'Confira o endereço de e-mail.';
    return field.validity.valid ? '' : field.validationMessage;
  }

  function validate(field) {
    const message = errorFor(field);
    field.setAttribute('aria-invalid', String(Boolean(message)));
    document.getElementById('err-' + field.id).textContent = message;
    return !message;
  }

  function updateHints() {
    dica.textContent = assunto.selectedOptions[0]?.dataset.hint || dicaInicial;
    count.textContent = duvida.value.length + ' / ' + duvida.maxLength;
  }

  function showStatus(text, error = false) {
    status.classList.toggle('is-error', error);
    status.textContent = text;
  }

  function offerEmail() {
    const body = ['Assunto: ' + assunto.value, duvida.value.trim(), 'Nome: ' + nome.value.trim(),
      'E-mail para retorno: ' + email.value.trim()];
    if (empresa.value.trim()) body.push('Empresa: ' + empresa.value.trim());
    emailLink.href = 'mailto:consuteccontabilidade@hotmail.com?subject=' + encodeURIComponent('Consulta — ' + assunto.value)
      + '&body=' + encodeURIComponent(body.join('\n\n'));
    emailLink.hidden = false;
  }

  form.addEventListener('input', event => {
    if (event.target === duvida) count.textContent = duvida.value.length + ' / ' + duvida.maxLength;
    if (event.target === assunto) updateHints();
    if (event.target.getAttribute('aria-invalid') === 'true') validate(event.target);
    if (!emailLink.hidden) {
      emailLink.hidden = true;
      showStatus('');
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    const invalid = campos.filter(field => !validate(field));
    if (invalid.length) {
      showStatus('Confira os campos indicados.', true);
      invalid[0].focus();
      return;
    }
    if (!endpoint) {
      offerEmail();
      showStatus('Sua consulta está pronta. Abra o e-mail e confirme o envio no seu aplicativo.');
      emailLink.focus();
      return;
    }
    const body = new URLSearchParams(new FormData(form));
    const groups = form.querySelectorAll('fieldset');
    for (const group of groups) group.disabled = true;
    sending = true;
    submit.disabled = true;
    submit.textContent = 'Enviando…';
    form.setAttribute('aria-busy', 'true');
    emailLink.hidden = true;
    showStatus('Enviando sua consulta…');
    try {
      const response = await fetch(endpoint, {method: 'POST', headers: {Accept: 'application/json'}, body});
      const result = await response.json().catch(() => null);
      if (!response.ok || !result || result.errors || result.error || result.ok === false) {
        const msg = response.status === 429 ? 'Muitas tentativas. Aguarde um instante para tentar novamente.'
          : 'O envio não foi confirmado. Tente novamente ou use o e-mail.';
        throw new Error(msg);
      }
      form.reset();
      form.hidden = true;
      success.hidden = false;
      success.querySelector('h2').focus();
    } catch (error) {
      offerEmail();
      showStatus(error instanceof TypeError ? 'Falha na conexão. Sua consulta foi preservada para nova tentativa.' : error.message, true);
    } finally {
      for (const group of groups) group.disabled = false;
      form.removeAttribute('aria-busy');
      submit.disabled = false;
      submit.textContent = submitLabel;
      sending = false;
    }
  });

  updateHints();
  submit.textContent = submitLabel;
  form.noValidate = true;
  form.classList.add('is-ready');
})();
