# PIX JÁ — landing page

Site estático (HTML + CSS + JS, sem build) hospedado na Vercel.

## Estrutura
- `index.html` — landing page (hero, como funciona, formulário, diferenciais, FAQ, CTA, rodapé, aviso de cookies)
- `privacidade.html` — política de privacidade (servida em `/privacidade`)
- `404.html` — página de erro
- `assets/js/config.js` — **número do WhatsApp e textos da mensagem** (edite aqui)
- `assets/js/landing.js` — formulário em 4 etapas, parallax, CTA fixo no mobile
- `assets/js/cookies.js` — aviso de cookies + Google Consent Mode v2
- `assets/css/` — `base.css` (tokens, botões, cookies) e `landing.css` (seções)
- `vercel.json` — URLs limpas, cache dos assets e cabeçalhos de segurança

## Editar textos
Os textos ficam direto no `index.html`. O número do WhatsApp fica em `assets/js/config.js`
(os links do HTML têm o número como reserva para quem estiver sem JavaScript; troque nos dois lugares).

## Rodar localmente
```
npx serve .
```

## Publicar
- Pelo painel: importe a pasta/repositório na Vercel (Framework Preset: **Other**, sem build command, output = raiz).
- Pela CLI: `npx vercel` (preview) e `npx vercel --prod` (produção).

## Tags de medição
Os eventos já vão para o `dataLayer` (`pj_form_step`, `pj_form_error`, `pj_whatsapp_submit`, `pj_click`,
`pj_consent_update`). Para usar GA4/Meta Pixel, adicione o Google Tag Manager no `<head>` — o Consent Mode
já começa com tudo negado e é liberado pelo aviso de cookies.
