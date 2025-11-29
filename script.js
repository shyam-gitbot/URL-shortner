// script.js - Minimal URL Shortener logic
(function () {
  const input = document.getElementById('url-input');
  const btn = document.getElementById('shorten-btn');
  const spinner = btn.querySelector('.btn-spinner');
  const statusEl = document.getElementById('status');
  const resultRow = document.getElementById('result-row');
  const shortUrlEl = document.getElementById('short-url');
  const copyBtn = document.getElementById('copy-btn');
  const copyFeedback = document.getElementById('copy-feedback');

  const isValidUrl = (url) => {
    try {
      const u = new URL(url);
      return /^https?:$/.test(u.protocol);
    } catch {
      return false;
    }
  };

  const setLoading = (loading) => {
    if (loading) {
      btn.setAttribute('disabled', 'true');
      spinner.style.display = 'inline-block';
      statusEl.textContent = 'Processing…';
    } else {
      btn.removeAttribute('disabled');
      spinner.style.display = 'none';
      statusEl.textContent = '';
    }
  };

  const showError = (message) => {
    statusEl.textContent = message;
    statusEl.style.color = getComputedStyle(document.documentElement).getPropertyValue('--danger');
    resultRow.classList.add('hidden');
    copyBtn.setAttribute('disabled', 'true');
  };
  const showInfo = (message) => {
    statusEl.textContent = message;
    statusEl.style.color = getComputedStyle(document.documentElement).getPropertyValue('--muted');
  };

  async function shorten(url) {
    // Primary: use is.gd API (JSON), over HTTPS
    // Docs: https://is.gd/apishorteningreference.php
    const endpoint = `https://is.gd/create.php?format=json&url=${encodeURIComponent(url)}`;
    const res = await fetch(endpoint, { method: 'GET', mode: 'cors' });
    if (!res.ok) {
      // is.gd returns 200 even for errors in some formats, but handle network errors
      throw new Error('Network error while contacting shortening service');
    }
    const data = await res.json();
    if (data.errorcode) {
      throw new Error(data.errormessage || 'Failed to shorten URL');
    }
    return data.shorturl; // e.g., https://is.gd/abc
  }

  function fallbackShorten(url) {
    // Client-side pseudo shortener when API fails: uses location with hash
    // Generates a compact hash based on URL; not global, but works for share/copy
    const bytes = new TextEncoder().encode(url);
    let h = 2166136261 >>> 0; // FNV-1a
    for (let i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = (h * 16777619) >>> 0;
    }
    const base62 = (n) => {
      const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
      let out = '';
      do { out = chars[n % 62] + out; n = Math.floor(n / 62); } while (n > 0);
      return out;
    };
    const code = base62(h).slice(0, 7);
    const origin = window.location.origin + window.location.pathname.replace(/index\.html$/, '');
    const short = `${origin}#${code}`;
    // Store mapping in sessionStorage for current session
    try {
      sessionStorage.setItem(`map:${code}`, url);
    } catch {}
    return short;
  }

  function resolveHashRedirect() {
    const hash = (location.hash || '').replace(/^#/, '');
    if (!hash) return;
    const key = `map:${hash}`;
    const mapped = sessionStorage.getItem(key);
    if (mapped && isValidUrl(mapped)) {
      location.replace(mapped);
    }
  }

  // Attempt hash redirect on load
  resolveHashRedirect();

  btn.addEventListener('click', async () => {
    copyFeedback.textContent = '';
    const url = input.value.trim();
    if (!isValidUrl(url)) {
      showError('Please enter a valid http(s) URL.');
      return;
    }

    setLoading(true);
    try {
      let short = await shorten(url);
      shortUrlEl.href = short;
      shortUrlEl.textContent = short;
      resultRow.classList.remove('hidden');
      copyBtn.removeAttribute('disabled');
      showInfo('Your shortened URL is ready.');
    } catch (e) {
      // Fallback
      const short = fallbackShorten(url);
      shortUrlEl.href = short;
      shortUrlEl.textContent = short;
      resultRow.classList.remove('hidden');
      copyBtn.removeAttribute('disabled');
      showInfo('Shortened via local fallback (no external service).');
    } finally {
      setLoading(false);
    }
  });

  copyBtn.addEventListener('click', async () => {
    const text = shortUrlEl.textContent;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      copyFeedback.textContent = 'Copied!';
      copyFeedback.style.color = getComputedStyle(document.documentElement).getPropertyValue('--success');
      setTimeout(() => { copyFeedback.textContent = ''; }, 1200);
    } catch {
      copyFeedback.textContent = 'Copy failed';
      copyFeedback.style.color = getComputedStyle(document.documentElement).getPropertyValue('--danger');
      setTimeout(() => { copyFeedback.textContent = ''; }, 1500);
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      btn.click();
    }
  });
})();