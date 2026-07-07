const PAGES_RECEIPT_BASE = 'https://apt-anet-integration-toolbox.pages.dev/receipt/sim/get';

export async function handleRequest(request) {
  if (request.method !== 'GET') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const url = new URL(request.url);
  const redirectUrl = new URL(PAGES_RECEIPT_BASE);
  url.searchParams.forEach((value, key) => {
    redirectUrl.searchParams.set(key, value);
  });

  return Response.redirect(redirectUrl.toString(), 302);
}