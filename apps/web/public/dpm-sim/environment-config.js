(function () {
  var gatewayOptions = {
    'sandbox-general': {
      label: 'Sandbox - General',
      apiLogin: 'QOAA0OCC$aP94Nn8t528',
      tranKey: '5SaT35b9D4h7kZP6',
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
      apiLogin: 'REPLACE_WITH_PROD_GENERAL_API_LOGIN_ID',
      tranKey: 'REPLACE_WITH_PROD_GENERAL_TRANSACTION_KEY',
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