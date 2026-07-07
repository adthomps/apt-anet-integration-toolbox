import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, PlayCircle, ExternalLink } from 'lucide-react';

import { methodData } from '@/data';
import MethodTopNav from '@/components/MethodTopNav';
import { Badge } from '@/components/ui/badge';
import AcceptCustomerForm from '@/components/AcceptCustomerForm';
import AcceptJSForm from '@/components/AcceptJSForm';
import AcceptUIForm from '@/components/AcceptUIForm';
import AcceptHostedForm from '@/components/AcceptHostedForm';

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

const hostedDemoCards: Record<string, Array<{ title: string; description: string; href: string; external?: boolean; form?: { action: string; linkId: string } }>> = {
  simpleCheckout: [
    {
      title: 'Simple Checkout Demo - Product',
      description: 'Hosted product checkout using a sandbox Simple Checkout payment button.',
      href: 'https://scotest.Authorize.net/payment/CatalogPayment.aspx',
      external: true,
      form: {
        action: 'https://scotest.Authorize.net/payment/CatalogPayment.aspx',
        linkId: 'a6247877-00b6-4ea6-b5a6-028025000d15',
      },
    },
    {
      title: 'Simple Checkout Demo - VAP',
      description: 'Hosted Simple Checkout payment button for a second sandbox catalog item.',
      href: 'https://scotest.Authorize.net/payment/CatalogPayment.aspx',
      external: true,
      form: {
        action: 'https://scotest.Authorize.net/payment/CatalogPayment.aspx',
        linkId: '575b9479-2ed3-4535-befc-022dc1fc48b8',
      },
    },
    {
      title: 'Simple Checkout - Receipt Link Demo',
      description: 'Merchant receipt page in link mode for return-flow testing.',
      href: '/receipt/simplecheckout/link',
    },
    {
      title: 'Simple Checkout - Receipt Get Demo',
      description: 'Merchant receipt page for query-string callback testing.',
      href: '/receipt/simplecheckout/get?x_trans_id=demo_sc_get_001&x_response_code=1&x_amount=10.00&x_invoice_num=INV-SC-GET-001',
    },
    {
      title: 'Simple Checkout - Receipt Post Demo',
      description: 'Merchant receipt page for post-style status rendering simulation.',
      href: '/receipt/simplecheckout/post?x_trans_id=demo_sc_post_001&x_response_code=1&x_amount=10.00&x_invoice_num=INV-SC-POST-001',
    },
  ],
  invoicing: [
    {
      title: 'Invoicing Demo',
      description: 'Sandbox invoice payment page showing the customer view-and-pay experience.',
      href: 'https://invoicetest.authorize.net/Invoicing/UI/#/viewandpay/gIxybnoRK7yPZuREPOXstwztuzy4r2NF5l1ozIJy7KPEBYu8DhCMHnvM7Rj424q7',
      external: true,
    },
  ],
  sim: [
    {
      title: 'SIM - Receipt Link Demo',
      description: 'Receipt link flow where the customer opens a merchant-hosted receipt view.',
      href: '/receipt/sim/link',
    },
    {
      title: 'SIM - Receipt Post Demo',
      description: 'Receipt data posted back to a merchant endpoint after payment completion.',
      href: '/receipt/sim/post?x_trans_id=demo_sim_post_001&x_response_code=1&x_amount=10.00&x_invoice_num=INV-SIM-POST-001',
    },
    {
      title: 'SIM - Receipt Get Demo',
      description: 'Receipt data returned to a merchant endpoint by query string.',
      href: '/receipt/sim/get?x_trans_id=demo_sim_get_001&x_response_reason_code=1&x_amount=10.00&x_invoice_num=INV-SIM-GET-001',
    },
    {
      title: 'SIM - Relay Response Demo',
      description: 'Relay response flow that returns the customer to the merchant site.',
      href: '/dpm-sim/relay.html',
    },
  ],
  dpm: [
    {
      title: 'DPM - Hosted Payment Demo',
      description: 'Direct Post Method demo with a merchant-hosted form posting to Authorize.net.',
      href: '/dpm-sim/dpm.html',
    },
    {
      title: 'DPM - Receipt Link Demo',
      description: 'Link-style receipt rendering simulation in toolbox UI.',
      href: '/receipt/dpm/link',
    },
    {
      title: 'DPM - Receipt Get Demo',
      description: 'Get-style receipt rendering simulation in toolbox UI.',
      href: '/receipt/dpm/get?x_trans_id=demo_dpm_get_001&x_response_reason_code=1&x_amount=10.00&x_invoice_num=INV-DPM-GET-001',
    },
    {
      title: 'DPM - Receipt Post Demo',
      description: 'Post-style receipt rendering simulation in toolbox UI.',
      href: '/receipt/dpm/post?x_trans_id=demo_dpm_post_001&x_response_code=1&x_amount=10.00&x_invoice_num=INV-DPM-POST-001',
    },
  ],
};

const HostedDemoGrid: React.FC<{ cards: typeof hostedDemoCards[string] }> = ({ cards }) => (
  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {cards.map((card) => (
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
            href={card.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Try Demo <ExternalLink className="inline align-text-bottom ml-1 w-4 h-4" aria-label="Opens external site" />
          </a>
        )}
      </div>
    ))}
  </div>
);

const DemoPage: React.FC = () => {
  const { methodId } = useParams<{ methodId?: string }>();
  const navigate = useNavigate();

  const rawMethodKey = methodId ?? '';
  const methodKey = rawMethodKey.toLowerCase() === 'simplecheckout' ? 'simpleCheckout' : rawMethodKey.toLowerCase();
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

  const cards = hostedDemoCards[methodKey];
  if (cards) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background p-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <MethodTopNav activeTab="demo" />
          <DemoHero method={method} />
          <HostedDemoGrid cards={cards} />
        </div>
      </div>
    );
  }

  // Fallback: render NotFound page if no demo is found for the method
  return <NotFound />;
};

export default DemoPage;
