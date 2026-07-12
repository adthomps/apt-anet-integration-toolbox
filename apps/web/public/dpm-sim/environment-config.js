(function () {
  var gatewayOptions = {
    'sandbox-general': {
      label: 'Sandbox - OCC Account',
      environmentName: 'sandbox',
      gatewayFlavor: 'general',
      action: 'https://test.authorize.net/gateway/transact.dll'
    },
    'sandbox-vap': {
      label: 'Sandbox - OCE Account',
      environmentName: 'sandbox',
      gatewayFlavor: 'vap',
      action: 'https://test.authorize.net/gateway/transact.dll'
    },
    'production-general': {
      label: 'Production - OCC Account',
      environmentName: 'production',
      gatewayFlavor: 'general',
      action: 'https://secure.authorize.net/gateway/transact.dll'
    },
    'production-vap': {
      label: 'Production - OCE Account',
      environmentName: 'production',
      gatewayFlavor: 'vap',
      action: 'https://secure.authorize.net/gateway/transact.dll'
    }
  };

  var defaultSelection = 'sandbox-general';
  var apiBase = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://127.0.0.1:8787'
    : 'https://apt-anet-integration-toolbox-worker.apt-account.workers.dev';

  function getOption(selection) {
    return gatewayOptions[selection] || gatewayOptions[defaultSelection];
  }

  window.APTGatewayEnvironments = {
    apiBase: apiBase,
    gatewayOptions: gatewayOptions,
    defaultSelection: defaultSelection,
    getOption: getOption
  };
})();
