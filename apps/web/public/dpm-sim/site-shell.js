(function () {
  const headerMount = document.getElementById('aptSiteHeader');
  const footerMount = document.getElementById('aptSiteFooter');
  const currentPath = (window.location.pathname || '').toLowerCase();

  if (headerMount) {
    headerMount.innerHTML = `
      <header class="apt-site-header">
        <div class="apt-site-header-inner">
          <a href="/" class="apt-brand" aria-label="APT Authorize.net Integration Toolbox home">
            <span class="apt-brand-badge" aria-hidden="true">APT</span>
            <span>
              <span class="apt-brand-title">Authorize.net Toolbox</span>
              <span class="apt-brand-subtitle">Applied Practical Thinking</span>
            </span>
          </a>
          <nav class="apt-site-nav" aria-label="Primary navigation">
            <a data-nav="home" href="/">API Methods</a>
            <a data-nav="feature" href="/feature-matrix">API Feature Matrix</a>
            <a data-nav="reference" href="/reference">Reference Library</a>
          </nav>
        </div>
      </header>
    `;

    const navMap = {
      home: currentPath === '/' || currentPath.includes('/demo/') || currentPath.includes('/overview/'),
      feature: currentPath.includes('/feature-matrix'),
      reference: currentPath.includes('/reference')
    };

    Object.keys(navMap).forEach(function (key) {
      if (!navMap[key]) return;
      const link = headerMount.querySelector(`[data-nav="${key}"]`);
      if (link) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  if (footerMount) {
    const year = new Date().getFullYear();
    footerMount.innerHTML = `
      <footer class="apt-site-footer">
        <div class="apt-site-footer-inner">
          <div class="apt-site-footer-grid">
            <section>
              <h3>Applied Practical Thinking</h3>
              <p>Authorize.net Integration Toolbox information and testing reference for implementation and support workflows.</p>
            </section>
            <nav aria-label="Footer navigation">
              <h3>Navigation</h3>
              <ul>
                <li><a href="/">Compare</a></li>
                <li><a href="/feature-matrix">Feature Matrix</a></li>
                <li><a href="/demo/acceptjs">AcceptJS Demo</a></li>
                <li><a href="/demo/acceptui">AcceptUI Demo</a></li>
              </ul>
            </nav>
            <section>
              <h3>Demo Context</h3>
              <p>These SIM/DPM pages are static test harnesses connected to your configured Worker callback routes.</p>
            </section>
          </div>
          <div class="apt-site-footer-note">
            <span>© ${year} Applied Practical Thinking. All rights reserved.</span>
            <span>Sandbox implementation reference and support-ready documentation.</span>
          </div>
        </div>
      </footer>
    `;
  }
})();
