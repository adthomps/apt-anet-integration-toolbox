import { Link } from 'react-router-dom';
import { methodData } from '@/data';
import { VasName, VasEvidence } from '@/components/VasCounterpartsCard';
import { productMappings } from '@/data/productMappings';
import { otherVasMappings } from '@/data/otherVasMappings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const VasMapPage = () => (
  <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <h1 className="text-3xl font-bold">Authorize.Net to VAS Map</h1>
    <p className="text-muted-foreground">Primary is the recommended target; alternate has trade-offs. SMB support is owner-provided, with evidence to verify. Support does not establish API parity, merchant entitlement, PCI scope or migration readiness.</p>
    <p><a className="text-primary underline" href="https://www.visaacceptance.com/en-us/acceptance-smb.html" target="_blank" rel="noreferrer">Visa SMB resource (unverified; opens in a new tab)</a></p>
    <Card><CardHeader><CardTitle as="h2">Registered ANET methods</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0">
      <table className="w-full text-sm"><caption className="sr-only">ANET methods and VAS SMB migration targets</caption><thead><tr><th scope="col" className="p-4 text-left">Authorize.Net Product / Method</th><th scope="col" className="p-4 text-left">VAS Product / Method</th></tr></thead><tbody>
        {Object.entries(methodData).map(([id,method]) => <tr key={id}><th scope="row" className="border-t border-border p-4 text-left font-normal align-top"><Link to={'/overview/' + id} className="text-primary hover:underline">{method.name}</Link></th><td className="border-t border-border p-4">
          {method.vasCounterparts?.length ? <ul className="space-y-3">{method.vasCounterparts.map(cp => <li key={cp.id}><VasName id={cp.id} /> <span className="text-xs">({cp.role})</span>{cp.note && <p className="text-sm text-muted-foreground">{cp.note}</p>}<VasEvidence id={cp.id} /></li>)}</ul> : <p>No VAS mapping yet</p>}
        </td></tr>)}
      </tbody></table>
    </CardContent></Card>
    <Card><CardHeader><CardTitle as="h2">Other Authorize.Net products</CardTitle></CardHeader><CardContent><ul className="space-y-4">{otherVasMappings.map(row => <li key={row.anetProduct}><span className="font-medium">{row.anetProduct}</span> → <VasName id={row.id} /> ({row.role}){row.note && <p className="text-sm text-muted-foreground">{row.note}</p>}<VasEvidence id={row.id} /></li>)}</ul></CardContent></Card>
    <Card><CardHeader><CardTitle as="h2">Additional product mappings</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0">
      <table className="w-full text-sm"><caption className="sr-only">Mapping-only products; owner direction pending verification</caption><thead><tr><th scope="col" className="p-4 text-left">Authorize.Net Product</th><th scope="col" className="p-4 text-left">VAS Product</th></tr></thead><tbody>{productMappings.map(row => <tr key={row.anetProduct ?? row.vasProduct}><th scope="row" className="border-t border-border p-4 text-left font-normal">{row.anetProduct ?? 'No ANET counterpart'}</th><td className="border-t border-border p-4">{row.disposition === 'no-support' ? 'No support' : row.vasProduct}{row.disposition === 'mapped' && ' (primary)'}<p className="text-xs text-muted-foreground">Evidence: {row.evidence === 'verified' ? 'Verified' : 'To verify'}{row.note ? ' · ' + row.note : ''}</p></td></tr>)}</tbody></table>
    </CardContent></Card>
  </main>
);
export default VasMapPage;
