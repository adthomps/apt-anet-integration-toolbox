const PAGES_RECEIPT_BASE = 'https://apt-anet-integration-toolbox.pages.dev/receipt/sim/post';

export async function handleRequest(request) {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const formData = await request.formData();
  const redirectUrl = new URL(PAGES_RECEIPT_BASE);
  for (const [key, value] of formData.entries()) {
    redirectUrl.searchParams.set(key, String(value));
  }

  return Response.redirect(redirectUrl.toString(), 303);
}