// script.js
(function () {
  // --- util: cria/garante o toast flutuante ---
  function ensureToast() {
    let box = document.getElementById('floating-msg');
    if (!box) {
      box = document.createElement('div');
      box.id = 'floating-msg';
      box.className = 'floating-msg';
      // estilos inline mínimos (você pode mover para CSS se preferir)
      box.style.display = 'none';
      box.style.position = 'fixed';
      box.style.top = '20px';
      box.style.right = '20px';
      box.style.padding = '12px 18px';
      box.style.borderRadius = '8px';
      box.style.boxShadow = '0 2px 8px rgba(0,0,0,0.25)';
      box.style.zIndex = '9999';
      box.style.fontFamily = 'Arial, sans-serif';
      box.style.fontSize = '14px';
      box.style.backgroundColor = 'rgba(220,53,69,0.95)'; // vermelho padrão
      box.style.color = '#fff';
      box.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      box.style.opacity = '0';
      box.style.transform = 'translateY(-10px)';
      document.body.appendChild(box);
    }
    return box;
  }

  function showFloatingMessage(text, options = {}) {
    const box = ensureToast();
    box.textContent = text;

    if (options.type === 'success') {
      box.style.backgroundColor = 'rgba(40,167,69,0.95)';
      box.style.color = '#fff';
    } else if (options.type === 'warning') {
      box.style.backgroundColor = 'rgba(255,193,7,0.95)';
      box.style.color = '#000';
    } else {
      box.style.backgroundColor = 'rgba(220,53,69,0.95)';
      box.style.color = '#fff';
    }

    box.style.display = 'block';
    // força reflow para garantir animação
    void box.offsetWidth;
    box.style.opacity = '1';
    box.style.transform = 'translateY(0)';

    if (box._hideTimeout) clearTimeout(box._hideTimeout);

    const duration = typeof options.duration === 'number' ? options.duration : 3000;
    box._hideTimeout = setTimeout(() => {
      box.style.opacity = '0';
      box.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        box.style.display = 'none';
      }, 250);
    }, duration);
  }

  // --- elementos da página ---
  const cadastrarBtn = document.getElementById('cadastrar-btn');
  const msgEl = document.getElementById('msg'); // seu elemento inline para mensagens de cadastro
  const usuarioInput = document.getElementById('user1');
  const senhaInput = document.getElementById('password1');

  // --- função de cadastro (mantém seu comportamento com msgEl) ---
  if (cadastrarBtn) {
    cadastrarBtn.addEventListener('click', async () => {
      const usuario = usuarioInput ? usuarioInput.value.trim() : '';
      const senha = senhaInput ? senhaInput.value : '';

      if (msgEl) {
        msgEl.style.color = '#fff';
        msgEl.textContent = '';
      }

      if (!usuario || !senha) {
        if (msgEl) {
          msgEl.textContent = 'Preencha usuário e senha para cadastrar.';
        } else {
          showFloatingMessage('Preencha usuário e senha para cadastrar.');
        }
        return;
      }

      try {
        const resp = await fetch('/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usuario, senha })
        });

        if (resp.status === 201) { // Created
          if (msgEl) {
            msgEl.style.color = '#b7ffb7';
            msgEl.textContent = '✅ Usuário cadastrado com sucesso. Você pode fazer login.';
          } else {
            showFloatingMessage('✅ Usuário cadastrado com sucesso. Você pode fazer login.', { type: 'success' });
          }
          // opcional: limpar campos
          // if (usuarioInput) usuarioInput.value = '';
          // if (senhaInput) senhaInput.value = '';
        } else if (resp.status === 409) {
          if (msgEl) {
            msgEl.style.color = '#ffd7d7';
            msgEl.textContent = '❌ Usuário já existe. Tente outro nome ou faça login.';
          } else {
            showFloatingMessage('❌ Usuário já existe. Tente outro nome ou faça login.');
          }
        } else {
          const text = await resp.text().catch(() => '');
          if (msgEl) {
            msgEl.textContent = 'Erro: ' + (text || resp.statusText);
          } else {
            showFloatingMessage('Erro: ' + (text || resp.statusText));
          }
        }
      } catch (err) {
        console.error(err);
        if (msgEl) {
          msgEl.textContent = 'Erro na conexão com o servidor.';
        } else {
          showFloatingMessage('Erro na conexão com o servidor.');
        }
      }
    });
  }

  // --- intercepta submit do form de login (se existir) ---
  // busca o form: se você tiver id="loginForm" vai usar; senão pega o primeiro form
  const form = document.getElementById('loginForm') || document.querySelector('form');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const usuario = usuarioInput ? usuarioInput.value.trim() : (form.querySelector('input[name="usuario"]') || {}).value || '';
      const senha = senhaInput ? senhaInput.value : (form.querySelector('input[name="senha"]') || {}).value || '';

      if (!usuario || !senha) {
        showFloatingMessage('Preencha usuário e senha.');
        return;
      }

      try {
        const response = await fetch('/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ usuario, senha }).toString()
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && data.success) {
          // login bem sucedido — redireciona para pagina2.html
          window.location.href = '/pagina2.html';
        } else {
          // mostra mensagem flutuante com a mensagem retornada pelo servidor (ou genérica)
          const msg = data && data.message ? data.message : '❌ Usuário ou senha inválidos';
          showFloatingMessage(msg);
        }
      } catch (err) {
        console.error('Erro na requisição de login:', err);
        showFloatingMessage('Erro de conexão. Tente novamente.');
      }
    });
  } else {
    console.warn('Formulário não encontrado: login não será interceptado.');
  }
})();
