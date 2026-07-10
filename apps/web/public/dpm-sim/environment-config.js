(function () {
  var gatewayOptions = {
    'sandbox-general': {
      label: 'Sandbox - General',
      apiLogin: '8Y3q4YkmD2Fg',
      tranKey: '4Hc23G843d7tbqS9',
      action: 'https://test.authorize.net/gateway/transact.dll'
    },
    'sandbox-vap': {
      label: 'Sandbox - VAP',
      apiLogin: '8q57jTU8u',
      tranKey: '246N2eh26UrE95cp',
      action: 'https://test.authorize.net/gateway/transact.dll'
    },
    'production-general': {
      label: 'Production - General',
      apiLogin: '59DhDt5HRM',
      tranKey: '2j35ZTY93thy729w',
      action: 'https://secure.authorize.net/gateway/transact.dll'
    },
    'production-vap': {
      label: 'Production - VAP',
      apiLogin: 'REPLACE_WITH_PROD_VAP_API_LOGIN_ID',
      tranKey: 'REPLACE_WITH_PROD_VAP_TRANSACTION_KEY',
      action: 'https://secure.authorize.net/gateway/transact.dll'
    }
  };

  var defaultSelection = 'sandbox-general';

  function getOption(selection) {
    return gatewayOptions[selection] || gatewayOptions[defaultSelection];
  }

  window.APTGatewayEnvironments = {
    gatewayOptions: gatewayOptions,
    defaultSelection: defaultSelection,
    getOption: getOption
  };
})();