// Outils communs du site : textes FR/EN, appels au serveur (valeurs publiques seulement).
(function () {
  'use strict';
  var cfg = window.OEIL_CONFIG || {};
  var en = (navigator.language || 'fr').toLowerCase().indexOf('en') === 0;
  window.OEIL = {
    en: en,
    t: function (fr, english) { return en ? english : fr; },
    fmt: function (text, params) {
      return text.replace(/\{(\w+)\}/g, function (_, k) { return params[k] == null ? '' : String(params[k]); });
    },
    money: function (amount) {
      return String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
    },
    ready: Boolean(cfg.supabaseUrl && cfg.publishableKey),
    // Tarifs publics (table plans, lisible sans compte).
    plans: function () {
      return fetch(cfg.supabaseUrl + '/rest/v1/plans?select=code,rank,name,prices,limits&order=rank', {
        headers: { apikey: cfg.publishableKey, Authorization: 'Bearer ' + cfg.publishableKey }
      }).then(function (r) { if (!r.ok) { throw new Error(String(r.status)); } return r.json(); });
    },
    // Edge Functions (checkout, admin) : la clé SasPay n'est jamais ici.
    call: function (fn, body, token) {
      return fetch(cfg.supabaseUrl + '/functions/v1/' + fn, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: cfg.publishableKey,
          Authorization: 'Bearer ' + (token || cfg.publishableKey)
        },
        body: JSON.stringify(body)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) { data.httpStatus = r.status; return data; });
      });
    },
    referral: function () {
      var fromUrl = (new URLSearchParams(location.search).get('ref') || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      try {
        if (fromUrl) { localStorage.setItem('oeil-ref', fromUrl); }
        return fromUrl || localStorage.getItem('oeil-ref') || '';
      } catch (e) { return fromUrl; }
    }
  };
})();
