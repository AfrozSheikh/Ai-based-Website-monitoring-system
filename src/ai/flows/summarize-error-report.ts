'use server';
/**
 * @fileOverview Summarizes the key elements of a web page that likely caused an error.
 *
 * - summarizeErrorReport - A function that summarizes the error report.
 * - SummarizeErrorReportInput - The input type for the summarizeErrorReport function.
 * - SummarizeErrorReportOutput - The return type for the summarizeErrorReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeErrorReportInputSchema = z.object({
  route: z.string().describe('The route of the page where the error occurred.'),
  errorType: z.string().describe('The type of error that occurred (e.g., 404, 500, JavaScript error).'),
  timestamp: z.string().describe('The timestamp of when the error occurred.'),
  pageHtml: z.string().describe('The HTML content of the page.'),
  consoleErrors: z.string().optional().describe('The console errors captured on the page, if any.'),
});
export type SummarizeErrorReportInput = z.infer<typeof SummarizeErrorReportInputSchema>;

const SummarizeErrorReportOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the key elements of the page that likely contributed to the error.'),
});
export type SummarizeErrorReportOutput = z.infer<typeof SummarizeErrorReportOutputSchema>;

export async function summarizeErrorReport(input: SummarizeErrorReportInput): Promise<SummarizeErrorReportOutput> {
  return summarizeErrorReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeErrorReportPrompt',
  input: {schema: SummarizeErrorReportInputSchema},
  output: {schema: SummarizeErrorReportOutputSchema},
  prompt: `You are an AI assistant specializing in web application error analysis.

You will receive an error report for a specific route on a website. Your task is to analyze the provided information, including the error type, timestamp, page HTML, and console errors (if available), and provide a concise summary of the key elements of the page that likely contributed to the error.

Consider factors such as broken links, server-side errors, JavaScript errors, and any relevant code snippets or DOM elements that seem suspicious.

Route: {{{route}}}
Error Type: {{{errorType}}}
Timestamp: {{{timestamp}}}
Page HTML: {{{pageHtml}}}
Console Errors: {{{consoleErrors}}}

Summary:`,
});

const summarizeErrorReportFlow = ai.defineFlow(
  {
    name: 'summarizeErrorReportFlow',
    inputSchema: SummarizeErrorReportInputSchema,
    outputSchema: SummarizeErrorReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
