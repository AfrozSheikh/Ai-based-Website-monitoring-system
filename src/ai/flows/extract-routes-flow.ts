'use server';
/**
 * @fileOverview Extracts all unique relative routes from a given webpage.
 *
 * - extractRoutes - A function that crawls a webpage and extracts all relative links.
 * - ExtractRoutesInput - The input type for the extractRoutes function.
 * - ExtractRoutesOutput - The return type for the extractRoutes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractRoutesInputSchema = z.object({
  baseUrl: z.string().url().describe('The base URL of the website to crawl.'),
});
export type ExtractRoutesInput = z.infer<typeof ExtractRoutesInputSchema>;

const ExtractRoutesOutputSchema = z.object({
  routes: z.array(z.string()).describe('An array of unique relative routes found on the page.'),
});
export type ExtractRoutesOutput = z.infer<typeof ExtractRoutesOutputSchema>;

export async function extractRoutes(input: ExtractRoutesInput): Promise<ExtractRoutesOutput> {
  return extractRoutesFlow(input);
}

const extractRoutesPrompt = ai.definePrompt({
  name: 'extractRoutesPrompt',
  input: {schema: z.object({pageHtml: z.string()})},
  output: {schema: ExtractRoutesOutputSchema},
  prompt: `You are a web crawler bot. Your task is to extract all unique relative URLs (starting with /) from the given HTML content. Do not include external links or anchor tags (#).

HTML Content:
{{{pageHtml}}}

Extract all unique relative routes from the HTML content.`,
});


const extractRoutesFlow = ai.defineFlow(
  {
    name: 'extractRoutesFlow',
    inputSchema: ExtractRoutesInputSchema,
    outputSchema: ExtractRoutesOutputSchema,
  },
  async (input) => {
    let pageHtml = '';
    try {
        const response = await fetch(input.baseUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch URL: ${response.statusText}`);
        }
        pageHtml = await response.text();
    } catch (e) {
        console.error("Error fetching URL:", e);
        throw new Error("Could not retrieve the content from the provided URL. Please ensure it is accessible.");
    }
    
    const {output} = await extractRoutesPrompt({pageHtml});
    
    if(!output) {
        return { routes: [] };
    }
    
    // Add root path if not present
    if(!output.routes.includes('/')) {
        output.routes.unshift('/');
    }
    
    return output;
  }
);
