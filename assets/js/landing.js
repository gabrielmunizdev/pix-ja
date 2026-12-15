/**
 * PIX JÁ — landing page.
 * Formulário de qualificação em 4 etapas → WhatsApp com mensagem pronta.
 * Nada vai para o servidor: as respostas ficam no sessionStorage até o envio.
 */
(function () {
	'use strict';

	var CFG = window.PJ_CONFIG || {};
	var STORE_KEY = 'pj_lead_v3';
	var TOTAL = 3; // etapas de pergunta; 5 = enviado
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	document.documentElement.classList.add('js');
	window.dataLayer = window.dataLayer || [];
	function track(event, data) {
		var payload = { event: event };
		for (var k in data) payload[k] = data[k];
		window.dataLayer.push(payload);
	}

	/* ------------------------------------------------------------------ */
	/* topo, revelação, CTA fixo                                            */
	/* ------------------------------------------------------------------ */
	var top = document.querySelector('[data-top]');
	function onScroll() {
		if (top) top.classList.toggle('is-solid', window.scrollY > 12);
	}
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();

	if ('IntersectionObserver' in window && !reduceMotion) {
		var revealIO = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) {
				if (e.isIntersecting) {
					e.target.classList.add('is-in');
					revealIO.unobserve(e.target);
				}
			});
		}, { rootMargin: '0px 0px -8% 0px' });
		document.querySelectorAll('.pj-section .pj-head, .pj-how__item, .pj-diff__item, .pj-faq__list, .pj-cta__in').forEach(function (el, i) {
			el.setAttribute('data-reveal', '');
			el.style.transitionDelay = (el.matches('.pj-how__item, .pj-diff__item') ? (i % 4) * 60 : 0) + 'ms';
			revealIO.observe(el);
		});
	}

	/* parallax do hero: rolagem (todas as telas) + ponteiro (desktop) */
	var pScope = document.querySelector('[data-parallax-scope]');
	if (pScope && !reduceMotion) {
		var layers = Array.prototype.map.call(pScope.querySelectorAll('[data-parallax]'), function (el) {
			return {
				el: el,
				y: parseFloat(el.getAttribute('data-parallax')) || 0,
				x: parseFloat(el.getAttribute('data-parallax-x')) || 0,
				d: parseFloat(el.getAttribute('data-depth')) || 0
			};
		});
		var heroEl = pScope.closest('.pj-hero');
		var px = 0, py = 0, tx = 0, ty = 0, ticking = false, inView = true;
		var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

		var paint = function () {
			ticking = false;
			var sy = Math.min(window.scrollY, heroEl.offsetHeight);
			// ponteiro com inércia curta
			px += (tx - px) * 0.12;
			py += (ty - py) * 0.12;
			layers.forEach(function (l) {
				var x = sy * l.x + px * l.d;
				var y = sy * l.y + py * l.d * 0.6;
				l.el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
			});
			if (Math.abs(tx - px) > 0.05 || Math.abs(ty - py) > 0.05) request();
		};
		var request = function () {
			if (!ticking && inView) { ticking = true; requestAnimationFrame(paint); }
		};
		window.addEventListener('scroll', request, { passive: true });
		if (finePointer) {
			heroEl.addEventListener('pointermove', function (e) {
				var r = heroEl.getBoundingClientRect();
				tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
				ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
				request();
			});
			heroEl.addEventListener('pointerleave', function () { tx = 0; ty = 0; request(); });
		}
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) request(); }).observe(heroEl);
		}
		request();
	}

	var dock = document.querySelector('[data-dock]');
	var heroActions = document.querySelector('.pj-hero__actions');
	var formSection = document.getElementById('avaliacao');
	var finalCta = document.querySelector('.pj-cta');
	if (dock && heroActions && formSection && 'IntersectionObserver' in window) {
		dock.hidden = false;
		var seen = { hero: true, form: false, cta: false };
		var dockIO = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) {
				if (e.target === heroActions) seen.hero = e.isIntersecting;
				if (e.target === formSection) seen.form = e.isIntersecting;
				if (e.target === finalCta) seen.cta = e.isIntersecting;
			});
			var on = !seen.hero && !seen.form && !seen.cta;
			dock.classList.toggle('is-on', on);
			document.body.classList.toggle('has-dock', on);
			dock.querySelector('a').tabIndex = on ? 0 : -1;
			dock.setAttribute('aria-hidden', on ? 'false' : 'true');
		});
		[heroActions, formSection, finalCta].forEach(function (el) { if (el) dockIO.observe(el); });
	}

	document.addEventListener('click', function (e) {
		var t = e.target.closest('[data-track]');
		if (t) track('pj_click', { pj_id: t.getAttribute('data-track') });
	});

	/* links "Falar com a equipe" e ano do rodapé a partir do config.js */
	function waLink(text) {
		var n = String(CFG.whatsapp || '').replace(/\D+/g, '');
		return n ? 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '') : '#';
	}
	document.querySelectorAll('[data-wa="generic"]').forEach(function (a) {
		a.href = waLink(CFG.msgGeneric || '');
	});
	document.querySelectorAll('[data-year]').forEach(function (el) {
		el.textContent = new Date().getFullYear();
	});

	/* ------------------------------------------------------------------ */
	/* formulário: 4 etapas → WhatsApp direto                               */
	/* ------------------------------------------------------------------ */
	var form = document.querySelector('[data-wizard]');
	if (!form) return;

	var steps = Array.prototype.slice.call(form.querySelectorAll('[data-step]'));
	var bars = form.querySelectorAll('.pj-progress__bar li');
	var progress = form.querySelector('[data-progress]');
	var countEl = form.querySelector('[data-progress-count]');
	var nameEl = form.querySelector('[data-progress-name]');
	var nav = form.querySelector('[data-nav]');
	var backBtn = form.querySelector('[data-back]');
	var nextBtn = form.querySelector('[data-next]');
	var nextLabel = form.querySelector('[data-next-label]');
	var sendAgain = form.querySelector('[data-send-again]');
	var waIcon = '<svg class="pj-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4.1A8 8 0 1 1 8.3 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8c-1-.4-1.8-1.2-2.2-2.2l.8-1-1-2z"/></svg>';
	var arrow = form.querySelector('[data-next-arrow]');
	var arrowHTML = arrow ? arrow.outerHTML : '';

	var state = load();
	var current = 1;

	function load() {
		try { return JSON.parse(sessionStorage.getItem(STORE_KEY)) || {}; } catch (err) { return {}; }
	}
	function save() {
		try { sessionStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) {}
	}

	/* ---------- máscara de telefone ---------- */
	function digits(v) { return String(v || '').replace(/\D+/g, ''); }
	function maskPhone(v) {
		var d = digits(v).slice(0, 11);
		if (d.length <= 2) return d.length ? '(' + d : '';
		if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
		if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
		return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
	}

	/* ---------- estado <-> campos ---------- */
	function restore() {
		Object.keys(state).forEach(function (name) {
			if (name.charAt(0) === '_') return;
			var els = form.elements[name];
			if (!els) return;
			if (els.length !== undefined && els[0] && els[0].type === 'radio') {
				Array.prototype.forEach.call(els, function (r) { r.checked = r.value === state[name]; });
			} else if (els.type === 'checkbox') {
				els.checked = !!state[name];
			} else {
				els.value = state[name];
			}
		});
	}

	form.addEventListener('input', onField);
	form.addEventListener('change', onField);
	function onField(e) {
		var el = e.target;
		if (!el.name) return;
		if (el.getAttribute('data-mask') === 'phone' && e.type === 'input') el.value = maskPhone(el.value);
		if (el.type === 'checkbox') state[el.name] = el.checked;
		else if (el.type === 'radio') { if (el.checked) state[el.name] = el.value; }
		else state[el.name] = el.value.trim();
		clearError(el.name);
		save();
		renderTicket(true);
	}

	/* ---------- validação ---------- */
	var DDD = /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])$/;
	function val(n) { return String(state[n] || '').trim(); }
	var rules = {
		1: function () { return {}; },
		2: function () { return val('car').length < 2 ? { car: 'Informe o modelo e o ano.' } : {}; },
		3: function () {
			var e = {};
			if (val('name').length < 2) e.name = 'Informe seu nome.';
			var p = digits(val('phone'));
			if (p.length < 10 || p.length > 11 || !DDD.test(p.slice(0, 2)) || (p.length === 11 && p.charAt(2) !== '9')) {
				e.phone = 'Informe um WhatsApp válido com DDD. Ex.: (11) 99999-9999';
			}
			if (val('city').length < 2) e.city = 'Informe a cidade.';
			if (!state.consent) e.consent = 'Para continuar, autorize o uso dos dados para a avaliação.';
			return e;
		}
	};

	function fieldOf(n) {
		var el = form.elements[n];
		return el && el.length !== undefined && el[0] && el[0].type === 'radio' ? el[0] : el;
	}
	function showErrors(errs) {
		var first = null;
		Object.keys(errs).forEach(function (n) {
			var box = form.querySelector('[data-err="' + n + '"]');
			if (box) box.textContent = errs[n];
			var t = fieldOf(n);
			if (!t || !t.classList) return;
			if (t.type !== 'radio' && t.type !== 'checkbox') t.classList.add('is-invalid');
			if (t.type === 'checkbox') t.closest('.pj-consent').classList.add('is-invalid');
			t.setAttribute('aria-invalid', 'true');
			if (!first) first = t;
		});
		if (first) first.focus();
		track('pj_form_error', { pj_step: current, pj_fields: Object.keys(errs).join(',') });
	}
	function clearError(n) {
		var box = form.querySelector('[data-err="' + n + '"]');
		if (box) box.textContent = '';
		var t = fieldOf(n);
		if (!t || !t.classList) return;
		t.classList.remove('is-invalid');
		t.removeAttribute('aria-invalid');
		if (t.type === 'checkbox') t.closest('.pj-consent').classList.remove('is-invalid');
	}

	/* ---------- navegação ---------- */
	function go(n, opts) {
		opts = opts || {};
		var back = n < current;
		current = n;
		state._step = n;
		save();

		var active = null;
		steps.forEach(function (s) {
			var on = +s.getAttribute('data-step') === n;
			s.hidden = !on;
			s.classList.remove('is-entering', 'is-back');
			if (on) {
				active = s;
				if (!opts.instant && !reduceMotion) {
					void s.offsetWidth;
					s.classList.add('is-entering');
					if (back) s.classList.add('is-back');
				}
			}
		});

		Array.prototype.forEach.call(bars, function (b, i) {
			b.classList.toggle('is-done', i + 1 < n);
			b.classList.toggle('is-current', i + 1 === n);
		});
		if (n <= TOTAL) {
			countEl.textContent = 'Etapa ' + n + ' de ' + TOTAL;
			nameEl.textContent = active.getAttribute('data-name');
		}
		progress.hidden = n > TOTAL;
		nav.hidden = n > TOTAL || n === 1;
		backBtn.hidden = n === 1;

		// última etapa: o botão já envia para o WhatsApp
		var last = n === TOTAL;
		nextBtn.classList.toggle('pj-nav__next--wa', last);
		nextBtn.innerHTML = last
			? waIcon + '<span data-next-label>Enviar pelo WhatsApp</span>'
			: '<span data-next-label>Continuar</span>' + arrowHTML;

		renderTicket(false);

		if (!opts.instant) {
			var rect = form.getBoundingClientRect();
			if (rect.top < 0 || rect.top > window.innerHeight * 0.4) {
				form.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
			}
			var title = active.querySelector('.pj-step__title');
			if (title) title.focus({ preventScroll: true });
			track('pj_form_step', { pj_step: n });
		}
	}

	form.addEventListener('submit', function (e) {
		e.preventDefault();
		if (current > TOTAL) return;
		var errs = rules[current]();
		if (Object.keys(errs).length) { showErrors(errs); return; }
		if (current < TOTAL) { go(current + 1); return; }
		send();
	});

	backBtn.addEventListener('click', function () { go(Math.max(1, current - 1)); });

	/* etapa 1: um botão só, que já abre a etapa do veículo */
	function start() {
		state.intent = 'Quero vender meu carro';
		save();
		go(2);
	}
	var startBtn = form.querySelector('[data-start]');
	if (startBtn) startBtn.addEventListener('click', start);


	/* ---------- mensagem e envio ---------- */
	function message() {
		var p = digits(val('phone'));
		var lines = [
			CFG.msgOpen || 'Olá, equipe PIX JÁ! Quero negociar meu veículo.',
			'',
			'Nome: ' + val('name'),
			'WhatsApp: ' + maskPhone(p),
			'Veículo (modelo e ano): ' + val('car'),
			'Cidade: ' + val('city')
		];
		if (val('intent') && val('intent').toLowerCase().indexOf('vender') === -1) lines.splice(2, 0, 'Objetivo: ' + val('intent'));
		lines.push('', CFG.msgClose || 'Gostaria de continuar minha avaliação.');
		return lines.join('\n');
	}

	function send() {
		var link = waLink(message());
		if (sendAgain) sendAgain.href = link;
		track('pj_whatsapp_submit', {});
		// dentro do clique: o navegador não bloqueia a nova aba
		var win = window.open(link, '_blank', 'noopener');
		if (!win) window.location.href = link;
		state._sent = true;
		go(TOTAL + 1);
	}

	/* ---------- ficha ao vivo ---------- */
	var ticketCar = document.querySelector('[data-ticket-car]');
	var ticketStatus = document.querySelector('[data-ticket-status]');
	var lastTicket = {};
	function renderTicket(animate) {
		if (!ticketCar) return;
		ticketCar.textContent = val('car') || 'Seu carro';
		ticketCar.classList.toggle('is-empty', !val('car'));
		['city', 'name', 'phone'].forEach(function (k) {
			var dd = document.querySelector('[data-t="' + k + '"]');
			if (!dd) return;
			var v = k === 'phone' ? (digits(val('phone')) ? maskPhone(digits(val('phone'))) : '') : val(k);
			v = v || '—';
			if (animate && lastTicket[k] !== undefined && lastTicket[k] !== v && !reduceMotion) {
				dd.classList.remove('is-new');
				void dd.offsetWidth;
				dd.classList.add('is-new');
			}
			dd.textContent = v;
			lastTicket[k] = v;
		});
		ticketStatus.textContent = current > TOTAL ? 'ENVIADA' : 'EM PREENCHIMENTO';
	}

	form.querySelector('[data-restart]').addEventListener('click', function () {
		state = {};
		try { sessionStorage.removeItem(STORE_KEY); } catch (err) {}
		form.reset();
		go(1);
	});

	/* ---------- início ---------- */
	restore();
	var startAt = Math.min(+state._step || 1, TOTAL);
	if (state._sent && +state._step === TOTAL + 1) {
		if (sendAgain) sendAgain.href = waLink(message());
		startAt = TOTAL + 1;
	}
	go(startAt, { instant: true });
})();
