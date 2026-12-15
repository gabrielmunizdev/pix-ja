/**
 * PIX JÁ — aviso de cookies.
 * Grava a escolha em localStorage, atualiza o Consent Mode e avisa as tags
 * (dataLayer "pj_consent_update" + evento "pj:consent" no window).
 */
(function () {
	'use strict';

	var KEY = 'pj_consent';
	var YEAR = 31536e6;
	var box = document.querySelector('[data-cookie]');
	if (!box) return;

	var prefs = box.querySelector('[data-cookie-prefs]');
	var btnCustomize = box.querySelector('[data-cookie-customize]');
	var btnSave = box.querySelector('[data-cookie-save]');
	var btnAccept = box.querySelector('[data-cookie-accept]');
	var btnReject = box.querySelector('[data-cookie-reject]');
	var lastFocus = null;

	function read() {
		try {
			var c = JSON.parse(localStorage.getItem(KEY) || 'null');
			return c && c.v === 1 && Date.now() - c.t < YEAR ? c : null;
		} catch (e) {
			return null;
		}
	}

	function apply(c) {
		window.PJConsent = c;
		if (typeof window.gtag === 'function') {
			window.gtag('consent', 'update', {
				analytics_storage: c.analytics ? 'granted' : 'denied',
				ad_storage: c.marketing ? 'granted' : 'denied',
				ad_user_data: c.marketing ? 'granted' : 'denied',
				ad_personalization: c.marketing ? 'granted' : 'denied'
			});
		}
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push({ event: 'pj_consent_update', pj_analytics: c.analytics, pj_marketing: c.marketing });
		try { window.dispatchEvent(new CustomEvent('pj:consent', { detail: c })); } catch (e) {}
	}

	function save(analytics, marketing) {
		var c = { v: 1, t: Date.now(), analytics: !!analytics, marketing: !!marketing };
		try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
		apply(c);
		close();
	}

	function open(withPrefs) {
		var c = read();
		prefs.elements.analytics.checked = !!(c && c.analytics);
		prefs.elements.marketing.checked = !!(c && c.marketing);
		togglePrefs(!!withPrefs);
		box.hidden = false;
		document.body.classList.add('pj-cookie-open');
		requestAnimationFrame(function () { box.classList.add('is-on'); });
	}

	function close() {
		box.classList.remove('is-on');
		document.body.classList.remove('pj-cookie-open');
		setTimeout(function () { box.hidden = true; }, 220);
		if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
		lastFocus = null;
	}

	function togglePrefs(on) {
		prefs.hidden = !on;
		btnSave.hidden = !on;
		btnCustomize.hidden = on;
		btnCustomize.setAttribute('aria-expanded', on ? 'true' : 'false');
		if (on) {
			var first = prefs.querySelector('input:not([disabled])');
			if (first) first.focus();
		}
	}

	btnAccept.addEventListener('click', function () { save(true, true); });
	btnReject.addEventListener('click', function () { save(false, false); });
	btnCustomize.addEventListener('click', function () { togglePrefs(true); });
	btnSave.addEventListener('click', function () {
		save(prefs.elements.analytics.checked, prefs.elements.marketing.checked);
	});
	prefs.addEventListener('submit', function (e) { e.preventDefault(); btnSave.click(); });

	// "Preferências de cookies" em qualquer lugar da página (rodapé, política)
	document.addEventListener('click', function (e) {
		var t = e.target.closest('[data-cookie-open]');
		if (!t) return;
		e.preventDefault();
		lastFocus = t;
		open(true);
	});

	// Esc fecha só quando já existe escolha salva (antes disso, é preciso decidir)
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !box.hidden && read()) close();
	});

	var stored = read();
	if (stored) {
		window.PJConsent = stored;
	} else {
		open(false);
	}
})();
