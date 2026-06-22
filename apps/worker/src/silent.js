export async function handleRequest(request) {
  if (request.method === "POST") {
    // Parse the POST request's body as form data
    const formData = await request.formData();
    const data = {};
    for (const entry of formData.entries()) {
      data[entry[0]] = entry[1];
    }
    // Optionally: log or process data here
    // Respond to Authorize.net to acknowledge receipt of the Silent Post
    return new Response('Silent Post received', {
      status: 200,
      headers: { 'Content-Type': 'text/plain' }
    });
  } else {
    // For browser GET or other methods, show a minimal HTML page
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Silent Post Endpoint</title>
  <link href="https://cdn.jsdelivr.net/npm/tailwindcss@3.4.1/dist/tailwind.min.css" rel="stylesheet">
</head>
<body class="bg-[hsl(210,20%,98%)] text-[hsl(215,25%,15%)] min-h-screen flex items-center justify-center">
  <div class="max-w-md w-full mx-auto p-6">
    <div class="rounded-lg border bg-white shadow-lg p-8 text-center">
      <h1 class="text-2xl font-bold mb-2 text-[hsl(210,100%,50%)]">Silent Post Endpoint</h1>
      <p class="mb-4">This endpoint is for receiving payment notifications from Authorize.net.<br>It does not display data in the browser.</p>
      <div class="mt-8 flex justify-end">
        <a href="/" class="inline-flex items-center px-4 py-2 bg-[hsl(210,100%,50%)] text-white rounded-md shadow hover:bg-[hsl(210,100%,45%)] transition">Back to Home</a>
      </div>
    </div>
  </div>
</body>
</html>
    `;
    return new Response(htmlContent, {
      status: 405,
      headers: { 'Content-Type': 'text/html' }
    });
  }
}