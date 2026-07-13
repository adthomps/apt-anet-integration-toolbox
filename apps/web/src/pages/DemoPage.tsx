import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, PlayCircle, ExternalLink, QrCode, Link as LinkIcon, MousePointerClick } from 'lucide-react';

import { methodData } from '@/data';
import MethodTopNav from '@/components/MethodTopNav';
import { Badge } from '@/components/ui/badge';
import AcceptCustomerForm from '@/components/AcceptCustomerForm';
import AcceptJSForm from '@/components/AcceptJSForm';
import AcceptUIForm from '@/components/AcceptUIForm';
import AcceptHostedForm from '@/components/AcceptHostedForm';
import DemoEnvironmentBanner from '@/components/DemoEnvironmentBanner';
import { useFlavor, type GatewayEnvironment } from '@/hooks/use-flavor';
import { getOAuthDemoConfig } from '@/lib/api';

import NotFound from './NotFound';


// Helper for badge color
const getBadgeClass = (type?: string) => {
  if (type === 'saq-a') return 'bg-success/10 text-success border-success/30';
  if (type === 'saq-aep') return 'bg-warning/20 text-warning border-warning/40';
  return 'bg-muted text-muted-foreground border-muted-foreground/30';
};

// Reusable Hero/Header Section (moved out of DemoPage to avoid re-creation)
interface DemoHeroProps {
  method: any;
}
const DemoHero: React.FC<DemoHeroProps> = ({ method }) => (
  <div className="space-y-6">
    <div className="flex items-center gap-3 flex-wrap">
      <h1 className="text-3xl font-bold">{method.name} Demo</h1>
      <Badge
        variant="outline"
        className={`gap-1 ${getBadgeClass(method.badge?.type)}`}
      >
        {method.badge?.type === 'saq-a' ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
        {method.badge.text}
      </Badge>
    </div>
    <p className="text-muted-foreground max-w-2xl">{method.description}</p>
    {method.tags && (
      <div className="flex gap-2 pt-2">
        {method.tags.map((tag: string) => (
          <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
        ))}
      </div>
    )}
    {/* Demo & Sandbox info card */}
    <div className="w-full mt-4">
      <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/10 p-4">
        <PlayCircle className="h-6 w-6 text-primary mt-1" />
        <div>
          <div className="font-semibold text-base text-foreground">Demo & Sandbox</div>
          <div className="text-muted-foreground text-base">Try out {method.name} and other payment flows in a safe sandbox environment. No real transactions are processed.</div>
        </div>
      </div>
    </div>
  </div>
);

type BaseHostedDemoCard = {
  title: string;
  description: string;
  href: string;
  hrefByEnvironment?: { sandbox: string; production: string };
  external?: boolean;
  form?: { action: string; linkId: string };
  qr?: { sandbox: string; production: string; alt: string };
};

type SimpleCheckoutType = 'dummyProduct' | 'dummyService' | 'dummyDonate';

type SimpleCheckoutDemoCard = BaseHostedDemoCard & {
  environment: GatewayEnvironment;
  checkoutType: SimpleCheckoutType;
  htmlButton: { action: string; linkId: string; buttonText: string };
  link: { href: string; label: string };
  qr: { imageUrl: string; alt: string };
};

type OAuthDemoConfig = {
  state: string;
  scope: string;
  sandbox: {
    authorizeBase: string;
    signUpBase: string;
    isvClientId: string;
    techPartnerClientId: string;
    redirectUri: string;
    resellerId: string;
    profileTypeAllInOne: string;
    profileTypeGatewayOnly: string;
  };
  production: {
    authorizeBase: string;
    signUpBase: string;
    isvClientId: string;
    techPartnerClientId: string;
    redirectUri: string;
    resellerId: string;
    profileTypeAllInOne: string;
    profileTypeGatewayOnly: string;
  };
};

function buildUrl(base: string, params: Record<string, string>) {
  const search = new URLSearchParams(params);
  return `${base}?${search.toString()}`;
}

function buildOAuthDemoCards(config: OAuthDemoConfig): BaseHostedDemoCard[] {
  return [
    {
      title: 'New Account Creation Sandbox - Tech Partner - All-in-one',
      description: 'Account Creation via Application: online application flow for all-in-one profile type.',
      href: buildUrl(config.sandbox.signUpBase, {
        resellerID: config.sandbox.resellerId,
        profileTypeID: config.sandbox.profileTypeAllInOne,
      }),
    },
    {
      title: 'New Account Creation Sandbox - Tech Partner - Gatway Only',
      description: 'Account Creation via Application: online application flow for gateway-only profile type.',
      href: buildUrl(config.sandbox.signUpBase, {
        resellerID: config.sandbox.resellerId,
        profileTypeID: config.sandbox.profileTypeGatewayOnly,
      }),
    },
    {
      title: 'New Account Creation + OAuth Grant Sandbox - Tech Partner - All-in-one',
      description: 'Account Creation + OAuth Registration: account creation with OAuth access grant (all-in-one).',
      href: buildUrl(config.sandbox.signUpBase, {
        resellerID: config.sandbox.resellerId,
        profileTypeID: config.sandbox.profileTypeAllInOne,
        sub: 'oauth',
        client_id: config.sandbox.techPartnerClientId,
        state: config.state,
        scope: config.scope,
        redirect_uri: config.sandbox.redirectUri,
      }),
    },
    {
      title: 'New Account Creation + OAuth Grant Sandbox - Tech Partner - Gatway Only',
      description: 'Account Creation + OAuth Registration: account creation with OAuth access grant (gateway-only).',
      href: buildUrl(config.sandbox.signUpBase, {
        resellerID: config.sandbox.resellerId,
        profileTypeID: config.sandbox.profileTypeGatewayOnly,
        sub: 'oauth',
        client_id: config.sandbox.techPartnerClientId,
        state: config.state,
        scope: config.scope,
        redirect_uri: config.sandbox.redirectUri,
      }),
    },
    {
      title: 'New Account + Connect to Authorize.net Production - ISV',
      description: 'API - OAuth Registration: production authorize flow for ISV OAuth onboarding.',
      href: buildUrl(config.production.authorizeBase, {
        sub: 'oauth',
        client_id: config.production.isvClientId,
        state: config.state,
        scope: config.scope,
        redirect_uri: config.production.redirectUri,
      }),
    },
    {
      title: 'Connect to Account OAuth Grant Sandbox - Tech Partner',
      description: 'OAuth Registration: existing sandbox account OAuth grant flow for tech partner.',
      href: buildUrl(config.sandbox.authorizeBase, {
        sub: 'oauth',
        client_id: config.sandbox.techPartnerClientId,
        state: config.state,
        scope: config.scope,
        redirect_uri: config.sandbox.redirectUri,
      }),
    },
  ];
}

const defaultOAuthDemoConfig: OAuthDemoConfig = {
  state: 'someValue',
  scope: 'read,write',
  sandbox: {
    authorizeBase: 'https://sandbox.authorize.net/oauth/authorize',
    signUpBase: 'https://sandbox.authorize.net/signUpNow',
    isvClientId: '-DFnckuNsv',
    techPartnerClientId: 'GHB4Lv0W4T',
    redirectUri: 'https://anetoauth.apt-account.workers.dev/',
    resellerId: '14584',
    profileTypeAllInOne: '2',
    profileTypeGatewayOnly: '1',
  },
  production: {
    authorizeBase: 'https://account.authorize.net/oauth/authorize',
    signUpBase: 'https://account.authorize.net/signUpNow',
    isvClientId: '-DFnckuNsv',
    techPartnerClientId: 'GHB4Lv0W4T',
    redirectUri: 'https://anetoauth.apt-account.workers.dev/',
    resellerId: '14584',
    profileTypeAllInOne: '2',
    profileTypeGatewayOnly: '1',
  },
};

const fallbackOAuthDemoCards = buildOAuthDemoCards(defaultOAuthDemoConfig);

const hostedDemoCards: Record<string, BaseHostedDemoCard[]> = {
  simpleCheckout: [
    {
      title: 'Simple Checkout Demo - Product (Legacy)',
      description: 'Legacy hosted product checkout demo retained for backward compatibility.',
      href: 'https://scotest.Authorize.net/payment/CatalogPayment.aspx',
      external: true,
      form: {
        action: 'https://scotest.Authorize.net/payment/CatalogPayment.aspx',
        linkId: 'a6247877-00b6-4ea6-b5a6-028025000d15',
      },
    },
  ],
  invoicing: [
    {
      title: 'Invoicing Demo',
      description: 'Sandbox invoice payment page showing the customer view-and-pay experience.',
      href: 'https://invoicetest.authorize.net/Invoicing/UI/#/viewandpay/gIxybnoRK7yPZuREPOXstwztuzy4r2NF5l1ozIJy7KPEBYu8DhCMHnvM7Rj424q7',
      hrefByEnvironment: {
        sandbox: 'https://invoicetest.authorize.net/Invoicing/UI/#/viewandpay/gIxybnoRK7yPZuREPOXstwztuzy4r2NF5l1ozIJy7KPEBYu8DhCMHnvM7Rj424q7',
        production: 'https://invoice.authorize.net:443/Invoicing/UI/#/viewandpay/Crw0VMgzL1NA9m03MKdfG5Q2o70tkl9kEkWzbxEktycudYitJIS0tl5rxTV5Mj2n',
      },
      external: true,
      qr: {
        sandbox: '/qr/invoicing/sandbox-dummy-invoice.png',
        production: '/qr/invoicing/production-dummy-invoice.png',
        alt: 'Invoicing QR code',
      },
    },
  ],
  sim: [
    {
      title: 'SIM - Receipt Link Demo',
      description: 'Pre-submit sandbox form for receipt link flow testing before posting to Authorize.net.',
      href: '/dpm-sim/link.html',
    },
    {
      title: 'SIM - Receipt Get Demo',
      description: 'Pre-submit sandbox form that simulates get-style receipt callback setup.',
      href: '/dpm-sim/get.html',
    },
    {
      title: 'SIM - Receipt Post Demo',
      description: 'Pre-submit sandbox form that simulates post-style receipt callback setup.',
      href: '/dpm-sim/post.html',
    },
    {
      title: 'SIM - Relay Response Demo',
      description: 'Pre-submit sandbox form for relay response return-flow testing before posting to Authorize.net.',
      href: '/dpm-sim/relay.html',
    },
    {
      title: 'SIM - Silent Post Activity',
      description: 'Recent Silent Post deliveries from the live Worker endpoint: date, transaction ID, response, and Sandbox/CAS vs Production.',
      href: '/reference/silent-post/activity',
    },
  ],
  dpm: [
    {
      title: 'DPM Demo',
      description: 'Pre-submit sandbox form for DPM flow testing before posting to Authorize.net.',
      href: '/dpm-sim/dpm.html',
    },
    {
      title: 'DPM - Silent Post Activity',
      description: 'Recent Silent Post deliveries from the live Worker endpoint: date, transaction ID, response, and Sandbox/CAS vs Production.',
      href: '/reference/silent-post/activity',
    },
  ],
};

const simpleCheckoutCards: SimpleCheckoutDemoCard[] = [
  {
    title: 'Dummy Product',
    description: 'Sandbox configuration setup for a fixed-price product checkout.',
    href: 'https://scotest.authorize.net/payment/CatalogPayment.aspx',
    environment: 'sandbox',
    checkoutType: 'dummyProduct',
    htmlButton: {
      action: 'https://scotest.authorize.net/payment/CatalogPayment.aspx',
      linkId: 'b158b188-9316-4979-bffa-b394a1405b08',
      buttonText: 'Buy Now!',
    },
    link: {
      href: 'https://scotest.authorize.net/payment/CatalogPayment.aspx?LinkId=b158b188-9316-4979-bffa-b394a1405b08',
      label: 'Sandbox Dummy Product Link',
    },
    qr: {
      imageUrl: '/qr/simple-checkout/sandbox-dummy-product.png',
      alt: 'Sandbox dummy product QR configuration',
    },
  },
  {
    title: 'Dummy Service',
    description: 'Sandbox configuration setup for a service-style checkout button.',
    href: 'https://scotest.authorize.net/payment/CatalogPayment.aspx',
    environment: 'sandbox',
    checkoutType: 'dummyService',
    htmlButton: {
      action: 'https://scotest.authorize.net/payment/CatalogPayment.aspx',
      linkId: 'd38fe8fe-2356-475b-83bc-d455bf28edae',
      buttonText: 'Sample Link Text',
    },
    link: {
      href: 'https://scotest.authorize.net/payment/CatalogPayment.aspx?LinkId=d38fe8fe-2356-475b-83bc-d455bf28edae',
      label: 'Sandbox Dummy Service Link',
    },
    qr: {
      imageUrl: '/qr/simple-checkout/sandbox-dummy-service.png',
      alt: 'Sandbox dummy service QR configuration',
    },
  },
  {
    title: 'Dummy Donate',
    description: 'Sandbox configuration setup for a donation checkout button.',
    href: 'https://scotest.authorize.net/payment/CatalogPayment.aspx',
    environment: 'sandbox',
    checkoutType: 'dummyDonate',
    htmlButton: {
      action: 'https://scotest.authorize.net/payment/CatalogPayment.aspx',
      linkId: 'a1485738-849b-45cc-89ab-29c3231a2548',
      buttonText: 'Sample Link Text',
    },
    link: {
      href: 'https://scotest.authorize.net/payment/CatalogPayment.aspx?LinkId=a1485738-849b-45cc-89ab-29c3231a2548',
      label: 'Sandbox Dummy Donate Link',
    },
    qr: {
      imageUrl: '/qr/simple-checkout/sandbox-dummy-donate.png',
      alt: 'Sandbox dummy donate QR configuration',
    },
  },
  {
    title: 'Dummy Product',
    description: 'Production configuration setup for a fixed-price product checkout.',
    href: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx',
    environment: 'production',
    checkoutType: 'dummyProduct',
    htmlButton: {
      action: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx',
      linkId: '9e2eb953-45ba-4295-a8d3-2f49bb5dce94',
      buttonText: 'Buy Dummy Product (Production)',
    },
    link: {
      href: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx?LinkId=9e2eb953-45ba-4295-a8d3-2f49bb5dce94',
      label: 'Production Dummy Product Link',
    },
    qr: {
      imageUrl: '/qr/simple-checkout/production-dummy-product.png',
      alt: 'Production dummy product QR configuration',
    },
  },
  {
    title: 'Dummy Service',
    description: 'Production configuration setup for a service-style checkout button.',
    href: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx',
    environment: 'production',
    checkoutType: 'dummyService',
    htmlButton: {
      action: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx',
      linkId: 'e875d0ba-beee-48b2-ad67-c79ddbfa6edc',
      buttonText: 'Buy Dummy Service (Production)',
    },
    link: {
      href: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx?LinkId=e875d0ba-beee-48b2-ad67-c79ddbfa6edc',
      label: 'Production Dummy Service Link',
    },
    qr: {
      imageUrl: '/qr/simple-checkout/production-dummy-service.png',
      alt: 'Production dummy service QR configuration',
    },
  },
  {
    title: 'Dummy Donate',
    description: 'Production configuration setup for a donation checkout button.',
    href: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx',
    environment: 'production',
    checkoutType: 'dummyDonate',
    htmlButton: {
      action: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx',
      linkId: '65a1ba01-6dc3-46a9-90ed-aa9698eeb792',
      buttonText: 'Donate to Dummy Cause (Production)',
    },
    link: {
      href: 'https://simplecheckout.authorize.net/payment/CatalogPayment.aspx?LinkId=65a1ba01-6dc3-46a9-90ed-aa9698eeb792',
      label: 'Production Dummy Donate Link',
    },
    qr: {
      imageUrl: '/qr/simple-checkout/production-dummy-donate.png',
      alt: 'Production dummy donate QR configuration',
    },
  },
];

const HostedDemoGrid: React.FC<{ cards: BaseHostedDemoCard[]; environmentName?: GatewayEnvironment }> = ({
  cards,
  environmentName = 'sandbox',
}) => (
  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {cards.map((card) => {
      const resolvedHref = card.hrefByEnvironment
        ? (environmentName === 'sandbox' ? card.hrefByEnvironment.sandbox : card.hrefByEnvironment.production)
        : card.href;

      return (
      <div key={card.title} className="border rounded-lg bg-card p-4 flex flex-col gap-2 shadow">
        <div className="font-semibold text-primary">{card.title}</div>
        <div className="text-muted-foreground text-sm mb-2">{card.description}</div>
        {card.form ? (
          <form name="PrePage" method="post" action={card.form.action} target="_blank" className="inline-block">
            <input type="hidden" name="LinkId" value={card.form.linkId} />
            <button type="submit" className="bg-muted text-foreground px-3 py-1 rounded font-semibold shadow hover:bg-muted/80 text-center">
              Try Demo <ExternalLink className="inline align-text-bottom ml-1 w-4 h-4" aria-label="Opens external site" />
            </button>
          </form>
        ) : (
          <a
            className="bg-muted text-foreground px-3 py-1 rounded font-semibold shadow hover:bg-muted/80 text-center"
            href={resolvedHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Try Demo <ExternalLink className="inline align-text-bottom ml-1 w-4 h-4" aria-label="Opens external site" />
          </a>
        )}
        {card.qr && (
          <div className="rounded-md border border-muted p-3 space-y-2 mt-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <QrCode className="w-4 h-4" />
              {environmentName === 'sandbox' ? 'Sandbox QR' : 'Production QR'}
            </div>
            <img
              src={environmentName === 'sandbox' ? card.qr.sandbox : card.qr.production}
              alt={card.qr.alt}
              className="w-36 h-36 object-cover rounded border border-muted mx-auto"
              loading="lazy"
            />
            <div className="text-xs text-muted-foreground break-words text-center">
              {environmentName === 'sandbox' ? card.qr.sandbox : card.qr.production}
            </div>
          </div>
        )}
      </div>
      );
    })}
  </div>
);

const checkoutTypeLabels: Record<SimpleCheckoutType, string> = {
  dummyProduct: 'Dummy Product',
  dummyService: 'Dummy Service',
  dummyDonate: 'Dummy Donate',
};

const SimpleCheckoutDemoGrid: React.FC<{ cards: SimpleCheckoutDemoCard[]; environmentName: GatewayEnvironment }> = ({
  cards,
  environmentName,
}) => (
  <div className="mt-8 space-y-4">
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
      <div className="font-semibold text-primary">{environmentName === 'sandbox' ? 'Sandbox configuration' : 'Production configuration'}</div>
      <p className="text-sm text-muted-foreground mt-1">
        Each checkout card is configured with HTML button, link, and QR image URL values.
      </p>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div key={`${card.environment}-${card.checkoutType}`} className="border rounded-lg bg-card p-4 flex flex-col gap-3 shadow">
          <div>
            <div className="font-semibold text-primary">{checkoutTypeLabels[card.checkoutType]}</div>
            <div className="text-muted-foreground text-sm mt-1">{card.description}</div>
          </div>

          <div className="rounded-md border border-muted p-3 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <MousePointerClick className="w-4 h-4" />
              HTML Button Configuration
            </div>
            <form name="PrePage" method="post" action={card.htmlButton.action} target="_blank" className="inline-block w-full">
              <input type="hidden" name="LinkId" value={card.htmlButton.linkId} />
              <button type="submit" className="bg-muted text-foreground px-3 py-1 rounded font-semibold shadow hover:bg-muted/80 text-center w-full">
                {card.htmlButton.buttonText}
              </button>
            </form>
            <div className="text-xs text-muted-foreground break-words">LinkId: {card.htmlButton.linkId}</div>
          </div>

          <div className="rounded-md border border-muted p-3 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <LinkIcon className="w-4 h-4" />
              Link Configuration
            </div>
            <a
              className="bg-muted text-foreground px-3 py-1 rounded font-semibold shadow hover:bg-muted/80 text-center block"
              href={card.link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {card.link.label} <ExternalLink className="inline align-text-bottom ml-1 w-4 h-4" aria-label="Opens external site" />
            </a>
            <div className="text-xs text-muted-foreground break-words">{card.link.href}</div>
          </div>

          <div className="rounded-md border border-muted p-3 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <QrCode className="w-4 h-4" />
              QR Image URL Configuration
            </div>
            <img
              src={card.qr.imageUrl}
              alt={card.qr.alt}
              className="w-36 h-36 object-cover rounded border border-muted mx-auto"
              loading="lazy"
            />
            <div className="text-xs text-muted-foreground break-words text-center">{card.qr.imageUrl}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const DemoPage: React.FC = () => {
  const { methodId } = useParams<{ methodId?: string }>();
  const navigate = useNavigate();
  const [debugMode, setDebugMode] = useState(false);
  const [oauthCards, setOauthCards] = useState<BaseHostedDemoCard[]>(fallbackOAuthDemoCards);
  const { gatewaySelection, gatewaySelectionLabel, environmentName, setGatewaySelection } = useFlavor();

  const rawMethodKey = methodId ?? '';
  const methodKey = rawMethodKey.toLowerCase() === 'simplecheckout' ? 'simpleCheckout' : rawMethodKey.toLowerCase();

  useEffect(() => {
    let cancelled = false;

    if (methodKey !== 'oauth') {
      return () => {
        cancelled = true;
      };
    }

    (async () => {
      const response = await getOAuthDemoConfig();
      if (!response?.success || cancelled) return;
      setOauthCards(buildOAuthDemoCards(response as OAuthDemoConfig));
    })();

    return () => {
      cancelled = true;
    };
  }, [methodKey]);

  const method = methodData[methodKey];
  if (!method) {
    return <NotFound />;
  }

  if ((method as any).hasDemo === false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <MethodTopNav activeTab="demo" />
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <p className="text-lg font-semibold text-foreground">{method.name}</p>
            <p className="text-muted-foreground max-w-md">
              No interactive demo is available for this integration method. Use the Guides or API Examples tabs to explore implementation details.
            </p>
          </div>
        </div>
      </div>
    );
  }


  // DRY: Map methodKey to form component
  const demoForms: Record<string, React.ComponentType<any>> = {
    acceptcustomer: AcceptCustomerForm,
    acceptui: AcceptUIForm,
    acceptjs: AcceptJSForm,
    accepthosted: AcceptHostedForm,
  };

  const DemoForm = demoForms[methodKey];
  if (DemoForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <MethodTopNav activeTab="demo" />
          <DemoHero method={method} />
          <div className="mt-8">
            <DemoForm
              onBack={() => navigate('/')}
              onOverview={() => navigate(`/overview/${methodId}`)}
              onApi={() => navigate(`/api/${methodId}`)}
              onGuides={() => navigate(`/guides/${methodId}`)}
              onAI={() => navigate(`/ai/${methodId}`)}
              onDiagram={() => navigate(`/diagrams/${methodId}`)}
              onDemo={() => navigate(`/demo/${methodId}`)}
              activeTab="demo"
              hideHero
            />
          </div>
        </div>
      </div>
    );
  }

  if (methodKey === 'simpleCheckout') {
    const environmentCards = simpleCheckoutCards.filter((card) => card.environment === environmentName);

    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          <MethodTopNav activeTab="demo" />
          <DemoHero method={method} />
          <DemoEnvironmentBanner
            gatewaySelection={gatewaySelection}
            gatewaySelectionLabel={gatewaySelectionLabel}
            environmentName={environmentName}
            setGatewaySelection={setGatewaySelection}
            debugMode={debugMode}
            onDebugModeChange={setDebugMode}
          />
          <SimpleCheckoutDemoGrid cards={environmentCards} environmentName={environmentName} />
        </div>
      </div>
    );
  }

  const cards = methodKey === 'oauth' ? oauthCards : hostedDemoCards[methodKey];
  if (cards) {
    if (methodKey === 'invoicing') {
      return (
        <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
          <div className="max-w-6xl mx-auto space-y-8">
            <MethodTopNav activeTab="demo" />
            <DemoHero method={method} />
            <DemoEnvironmentBanner
              gatewaySelection={gatewaySelection}
              gatewaySelectionLabel={gatewaySelectionLabel}
              environmentName={environmentName}
              setGatewaySelection={setGatewaySelection}
              debugMode={debugMode}
              onDebugModeChange={setDebugMode}
            />
            <HostedDemoGrid cards={cards} environmentName={environmentName} />
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <MethodTopNav activeTab="demo" />
          <DemoHero method={method} />
          <HostedDemoGrid cards={cards} environmentName={environmentName} />
        </div>
      </div>
    );
  }

  // Fallback: render NotFound page if no demo is found for the method
  return <NotFound />;
};

export default DemoPage;
