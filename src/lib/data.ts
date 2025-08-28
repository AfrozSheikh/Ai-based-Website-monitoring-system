import type { MonitoredRoute, ErrorReport } from './types';
import { subMinutes, formatISO } from 'date-fns';

const genericPageHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Sample Page</title>
</head>
<body>
    <header><h1>Welcome</h1></header>
    <nav>
        <a href="/home">Home</a>
        <a href="/about">About</a>
        <a href="/contact-us">Contact</a>
        <a href="/broken-link">Broken</a>
    </nav>
    <main><p>This is a sample page for WebWatch analysis.</p></main>
    <script>
        // Simulating a script that might cause issues
        document.querySelector('.non-existent-class')?.addEventListener('click', () => {
            console.log('This will not work and might throw an error if the element is not found.');
        });
    </script>
    <footer><p>&copy; ${new Date().getFullYear()} WebWatch</p></footer>
</body>
</html>`;

const errorReports: Record<string, ErrorReport> = {
  "/blog/post-123": {
    id: "err-1",
    type: "NOT_FOUND",
    timestamp: formatISO(subMinutes(new Date(), 2)),
    statusCode: 404,
    message: "The requested resource /blog/post-123 was not found on this server.",
    consoleOutput: "Failed to load resource: the server responded with a status of 404 (Not Found)",
    pageHtml: `<!DOCTYPE html><html><body><h1>404 Not Found</h1><p>The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.</p></body></html>`,
  },
  "/admin/dashboard": {
    id: "err-2",
    type: "SERVER_ERROR",
    timestamp: formatISO(subMinutes(new Date(), 5)),
    statusCode: 500,
    message: "Internal Server Error. Please check server logs for details.",
    consoleOutput: "GET https://example.com/admin/dashboard 500 (Internal Server Error)",
    pageHtml: `<!DOCTYPE html><html><body><h1>500 Internal Server Error</h1><p>There is a problem with the resource you are looking for, and it cannot be displayed.</p></body></html>`,
  },
  "/checkout": {
    id: "err-3",
    type: "CLIENT_ERROR",
    timestamp: formatISO(subMinutes(new Date(), 15)),
    message: "Uncaught TypeError: Cannot read properties of null (reading 'addEventListener')",
    consoleOutput: "Uncaught TypeError: Cannot read properties of null (reading 'addEventListener') at checkout.js:42",
    pageHtml: `<!DOCTYPE html>
<html>
<head><title>Checkout</title></head>
<body>
    <h1>Checkout</h1>
    <button id="non-existent-button">Pay Now</button>
    <script>
        // This script will fail because the button with id 'pay-button' does not exist.
        document.getElementById('pay-button').addEventListener('click', () => {
            alert('Payment processed!');
        });
    </script>
</body>
</html>`,
  },
  "/products/heavy-image-gallery": {
      id: "err-4",
      type: "PERFORMANCE",
      timestamp: formatISO(subMinutes(new Date(), 25)),
      message: "Page load time exceeds 3.0s threshold.",
      pageLoadTime: 4580, // in ms
      consoleOutput: "No console errors.",
      pageHtml: genericPageHtml.replace('</main>', '<img src="https://picsum.photos/4000/3000" alt="Large Image" /><img src="https://picsum.photos/4000/3000" alt="Large Image 2" /></main>'),
  }
};

export const getMockRoutes = (): MonitoredRoute[] => [
  {
    id: "route-1",
    path: "/",
    status: "OK",
    lastChecked: formatISO(subMinutes(new Date(), 1)),
  },
  {
    id: "route-2",
    path: "/about",
    status: "OK",
    lastChecked: formatISO(subMinutes(new Date(), 1)),
  },
  {
    id: "route-3",
    path: "/blog/post-123",
    status: "ERROR",
    lastChecked: formatISO(subMinutes(new Date(), 2)),
    report: errorReports["/blog/post-123"],
  },
  {
    id: "route-4",
    path: "/contact",
    status: "OK",
    lastChecked: formatISO(subMinutes(new Date(), 3)),
  },
  {
    id: "route-5",
    path: "/admin/dashboard",
    status: "ERROR",
    lastChecked: formatISO(subMinutes(new Date(), 5)),
    report: errorReports["/admin/dashboard"],
  },
  {
    id: "route-6",
    path: "/checkout",
    status: "ERROR",
    lastChecked: formatISO(subMinutes(new Date(), 15)),
    report: errorReports["/checkout"],
  },
  {
    id: "route-7",
    path: "/products/heavy-image-gallery",
    status: "ERROR",
    lastChecked: formatISO(subMinutes(new Date(), 25)),
    report: errorReports["/products/heavy-image-gallery"],
  },
  {
    id: "route-8",
    path: "/pricing",
    status: "MONITORING",
    lastChecked: formatISO(new Date()),
  },
];
