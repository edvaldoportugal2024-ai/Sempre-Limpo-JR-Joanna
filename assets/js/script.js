// Integração backend (opcional): mude para true apenas depois de configurar
// RESEND_API_KEY + EMAIL_FROM no Vercel, para o botão de e-mail enviar o
// PDF da proposta pelo servidor (ver README.md).
const BACKEND_ATIVO = false;
async function enviarParaBackend(dados){
  if(!BACKEND_ATIVO) return {ok:false, motivo:'backend-nao-configurado'};
  const r = await fetch('/api/orcamento', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(dados)});
  return {ok:r.ok, status:r.status};
}
(function(){
  "use strict";
  var PHONE_WA = "351960457120";
  var EMAIL = "joannaportugal.2024@gmail.com";

  document.getElementById("year").textContent = new Date().getFullYear();

  var form = document.getElementById("quote-form");
  var errorBox = document.getElementById("form-error");
  var tipo = document.getElementById("f-tipo");

  // Service cards preselect the space type and jump to the form.
  var serviceButtons = document.querySelectorAll("[data-service]");
  Array.prototype.forEach.call(serviceButtons, function(btn){
    btn.addEventListener("click", function(){
      tipo.value = btn.getAttribute("data-service");
      document.getElementById("orcamento").scrollIntoView({behavior:"smooth"});
      window.setTimeout(function(){
        document.getElementById("f-nome").focus({preventScroll:true});
      }, 650);
    });
  });

  function val(id){
    var el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function validate(){
    var missing = [];
    if(!val("f-nome")) missing.push("o nome / empresa");
    if(!val("f-tipo")) missing.push("o tipo de espaço");
    if(!val("f-localidade")) missing.push("a localidade");
    if(missing.length){
      errorBox.textContent = "Falta preencher: " + missing.join(", ") + ".";
      errorBox.classList.add("show");
      errorBox.scrollIntoView({behavior:"smooth", block:"center"});
      return false;
    }
    errorBox.classList.remove("show");
    return true;
  }

  function buildMessage(){
    var lines = [
      "Olá, Sempre Limpa JR! Gostaria de pedir um orçamento de limpeza.",
      "",
      "Nome / Empresa: " + val("f-nome"),
      "Tipo de espaço: " + val("f-tipo"),
      "Localidade: " + val("f-localidade") + " (Algarve)"
    ];
    if(val("f-contacto"))   lines.push("O meu contacto: " + val("f-contacto"));
    if(val("f-frequencia")) lines.push("Frequência pretendida: " + val("f-frequencia"));
    if(val("f-area"))       lines.push("Área aproximada: " + val("f-area"));
    if(val("f-horario"))    lines.push("Horário preferido: " + val("f-horario"));
    var servicos=[].map.call(form.querySelectorAll("input[name=servicos]:checked"),function(i){return i.value;}).join(", ");
    if(servicos) lines.push("Serviços pretendidos: " + servicos);
    if(val("f-produtos"))   lines.push("Produtos de limpeza: " + val("f-produtos"));
    if(val("f-mensagem")){ lines.push(""); lines.push("Detalhes: " + val("f-mensagem")); }
    lines.push("");
    lines.push("Obrigado!");
    return lines.join("\n");
  }

  form.addEventListener("submit", function(ev){
    ev.preventDefault();
    if(!validate()) return;
    var url = "https://wa.me/" + PHONE_WA + "?text=" + encodeURIComponent(buildMessage());
    window.open(url, "_blank", "noopener");
  });

  function collectData(){
    return {
      nome: val("f-nome"), contacto: val("f-contacto"), tipo: val("f-tipo"),
      localidade: val("f-localidade"), frequencia: val("f-frequencia"),
      area: val("f-area"), horario: val("f-horario"),
      servicos: [].map.call(form.querySelectorAll("input[name=servicos]:checked"),function(i){return i.value;}),
      produtos: val("f-produtos"), mensagem: val("f-mensagem")
    };
  }

  document.getElementById("send-mail").addEventListener("click", function(){
    if(!validate()) return;
    var dados=collectData();
    dados.servicos=(dados.servicos||[]).join(", ");
    fetch("/api/orcamento",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(dados)})
      .then(function(r){ if(!r.ok) throw new Error("api"); return r.blob(); })
      .then(function(blob){
        var a=document.createElement("a"); a.href=URL.createObjectURL(blob);
        a.download="proposta-sempre-limpa-jr.pdf"; a.click();
        errorBox.textContent="Proposta em PDF gerada e descarregada. Para confirmar o servico, assine e devolva para joannaportugal.2024@gmail.com ou envie por WhatsApp.";
        errorBox.classList.add("show");
      })
      .catch(function(){ abrirMailto(); });
  });

  function abrirMailto(){
    var subject = "Pedido de orçamento — " + val("f-tipo") + " em " + val("f-localidade") + " (Algarve)";
    var url = "mailto:" + EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(buildMessage());
    window.location.href = url;
  }

  // Clear the error as soon as the visitor fixes a required field.
  ["f-nome","f-tipo","f-localidade"].forEach(function(id){
    document.getElementById(id).addEventListener("input", function(){
      errorBox.classList.remove("show");
    });
    document.getElementById(id).addEventListener("change", function(){
      errorBox.classList.remove("show");
    });
  });
})();

// Menu do telemóvel
(function(){
  var btn=document.getElementById('menu-btn'), nav=document.getElementById('main-nav');
  if(!btn||!nav) return;
  function fechar(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','Abrir menu');btn.textContent='☰';}
  btn.addEventListener('click',function(){
    var aberto=nav.classList.toggle('open');
    btn.setAttribute('aria-expanded',aberto?'true':'false');
    btn.setAttribute('aria-label',aberto?'Fechar menu':'Abrir menu');
    btn.textContent=aberto?'✕':'☰';
  });
  nav.addEventListener('click',function(e){if(e.target.tagName==='A')fechar();});
  document.addEventListener('click',function(e){if(!nav.contains(e.target)&&e.target!==btn)fechar();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')fechar();});
})();
