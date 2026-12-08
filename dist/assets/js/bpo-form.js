'use strict';

// Formulário de contato do BPO Financeiro: validação associada aos controles,
// sugestão pela folha ativa sem sobrescrever escolha manual, bloqueio de reenvio
// e envio assíncrono quando um endpoint público estiver configurado.
(() => {
  const section = document.querySelector('.bpo-desk');
  const form = document.querySelector('.bpo-form');
  if (!form) return;

  const disclosure = form.closest('details');
  const success = disclosure.querySelector('.bpo-success');
  const nome = form.querySelector('#bpo-nome');
  const email = form.querySelector('#bpo-email');
  const assunto = form.querySelector('#bpo-assunto');
  const duvida = form.querySelector('#bpo-duvida');
  const count = form.querySelector('.field-count');
  const submit = form.querySelector('.bpo-submit');
  const status = form.querySelector('.bpo-status');
  const mailtoLink = section?.querySelector('.bpo-mailto');

  let userPickedSubject = false;
  let sending = false;

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(field, message) {
    const err = form.querySelector('#err-' + field.id);
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (err) err.textContent = message || '';
  }

  function validateField(field) {
    const val = field.value.trim();
    if (field === nome) {
      if (val.length < 2) { setError(field, 'Informe seu nome para o retorno.'); return false; }
      setError(field, '');
      return true;
    }
    if (field === email) {
      if (!val) { setError(field, 'Informe um e-mail para retorno.'); return false; }
      if (!EMAIL_RE.test(val)) { setError(field, 'Informe um endereço de e-mail válido.'); return false; }
      setError(field, '');
      return true;
    }
    if (field === assunto) {
      if (!val) { setError(field, 'Escolha um assunto sobre BPO Financeiro.'); return false; }
      setError(field, '');
      return true;
    }
    if (field === duvida) {
      if (field.value.length > 400) { setError(field, 'Reduza a dúvida para até 400 caracteres.'); return false; }
      setError(field, '');
      return true;
    }
    return true;
  }

  function updateCount() {
    if (count && duvida) count.textContent = `${duvida.value.length} / 400`;
  }

  function syncMailto() {
    if (!mailtoLink) return;
    const subj = assunto.value ? `Consulta BPO: ${assunto.value}` : 'Consulta sobre BPO Financeiro';
    const lines = [];
    if (nome.value.trim()) lines.push(`Nome: ${nome.value.trim()}`);
    if (email.value.trim()) lines.push(`E-mail para retorno: ${email.value.trim()}`);
    if (assunto.value) lines.push(`Assunto: ${assunto.value}`);
    if (duvida.value.trim()) lines.push(`Dúvida: ${duvida.value.trim()}`);
    const body = lines.length ? `&body=${encodeURIComponent(lines.join('\n'))}` : '';
    mailtoLink.href = `mailto:consuteccontabilidade@hotmail.com?subject=${encodeURIComponent(subj)}${body}`;
  }

  function setStatus(kind, text) {
    status.className = 'bpo-status' + (kind ? ` is-${kind}` : '');
    status.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    status.textContent = text;
  }

  success.querySelector('.bpo-return').addEventListener('click', () => {
    disclosure.open = false;
    disclosure.classList.remove('is-complete');
    success.hidden = true;
    document.querySelector('#titulo')?.focus({preventScroll: true});
  });

  assunto.addEventListener('change', () => {
    userPickedSubject = Boolean(assunto.value);
    if (assunto.getAttribute('aria-invalid') === 'true') validateField(assunto);
    syncMailto();
  });

  [nome, email, duvida].forEach(field => {
    field.addEventListener('input', () => {
      if (field === duvida) updateCount();
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      syncMailto();
    });
  });

  section?.addEventListener('bpo:topic', event => {
    if (userPickedSubject) return;
    const title = event.detail?.title;
    if (title && [...assunto.options].some(opt => opt.value === title)) {
      assunto.value = title;
      if (assunto.getAttribute('aria-invalid') === 'true') validateField(assunto);
      syncMailto();
    }
  });

  updateCount();

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;

    const fields = [nome, email, assunto, duvida];
    const invalid = fields.filter(f => !validateField(f));
    if (invalid.length) {
      setStatus('error', 'Confira os campos destacados antes de enviar.');
      invalid[0].focus();
      return;
    }

    const endpoint = (form.dataset.endpoint || form.getAttribute('action') || '').trim();
    if (!endpoint) {
      syncMailto();
      setStatus('pending', 'Use o link de e-mail acima para abrir a mensagem com os dados preenchidos.');
      return;
    }

    sending = true;
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    submit.textContent = 'Enviando…';
    setStatus('', 'Enviando sua solicitação…');

    try {
      const body = new URLSearchParams(new FormData(form));
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {'Accept': 'application/json', 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'},
        body,
      });

      let payload = null;
      try { payload = await res.json(); } catch { /* resposta não JSON */ }

      if (res.ok && !payload?.errors && payload) {
        form.reset();
        userPickedSubject = false;
        updateCount();
        syncMailto();
        fields.forEach(f => setError(f, ''));
        setStatus('', '');
        success.hidden = false;
        disclosure.open = true;
        disclosure.classList.add('is-complete');
        success.querySelector('h3').focus();
      } else if (res.status === 429) {
        setStatus('error', 'Muitas tentativas em sequência. Aguarde um instante e tente novamente, ou escreva para consuteccontabilidade@hotmail.com.');
      } else {
        if (payload?.errors && Array.isArray(payload.errors)) {
          for (const item of payload.errors) {
            if (item.field === 'email') setError(email, 'O provedor recusou o endereço de e-mail informado.');
          }
        }
        setStatus('error', 'Não foi possível concluir o envio. Sua mensagem foi mantida para nova tentativa.');
      }
    } catch {
      setStatus('error', 'Sem resposta do servidor de envio. Sua mensagem foi preservada — tente novamente ou use o e-mail consuteccontabilidade@hotmail.com.');
    } finally {
      sending = false;
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
      submit.textContent = 'Enviar dúvida sobre BPO';
    }
  });
  form.noValidate = true;
  form.classList.add('is-ready');
})();
