// public/js/phoneMask.js
// Aplica formatação automática de telefone brasileiro enquanto o usuário digita
(function(){
  function onlyDigits(value) {
    return value.replace(/\D/g, '');
  }

  function formatBR(phone) {
    const digits = onlyDigits(phone);
    if (!digits) return '';
    // Formatos: (XX) XXXXX-XXXX (11 dígitos) ou (XX) XXXX-XXXX (10 dígitos)
    if (digits.length <= 2) return '(' + digits;
    if (digits.length <= 6) return '(' + digits.slice(0,2) + ') ' + digits.slice(2);
    if (digits.length <= 10) return '(' + digits.slice(0,2) + ') ' + digits.slice(2,6) + '-' + digits.slice(6);
    // 11 ou mais
    return '(' + digits.slice(0,2) + ') ' + digits.slice(2,7) + '-' + digits.slice(7,11);
  }

  function onInput(e) {
    const el = e.target;
    const start = el.selectionStart;
    const oldVal = el.value;
    const formatted = formatBR(oldVal);
    el.value = formatted;

    // tenta restaurar cursor para o fim da parte digitada
    try {
      el.setSelectionRange(el.value.length, el.value.length);
    } catch (err) {}
  }

  function attach(selector){
    const el = document.querySelector(selector);
    if (!el) return;
    el.addEventListener('input', onInput);
    // Format on blur to normalize final value
    el.addEventListener('blur', function(e){
      e.target.value = formatBR(e.target.value);
    });
  }

  // Expor para uso manual caso necessário
  window.PhoneMask = { attach };

  // Auto attach para inputs comuns
  document.addEventListener('DOMContentLoaded', function(){
    attach('#phone');
    attach('input[name="phone"]');
    attach('#telefone');
    attach('input[name="telefone"]');
  });
})();
