'use server';

import { summarizeErrorReport } from '@/ai/flows/summarize-error-report';
import type { SummarizeErrorReportInput } from '@/ai/flows/summarize-error-report';

export async function getErrorSummary(input: SummarizeErrorReportInput) {
  // Add a fake delay to simulate network latency
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  try {
    const result = await summarizeErrorReport(input);
    return { summary: result.summary, error: null };
  } catch (e) {
    console.error('AI Summarization Error:', e);
    // Return a mock summary on failure for demonstration purposes
    return { 
      summary: "The AI analysis indicates a potential issue with a JavaScript event listener on the checkout page. The script attempts to attach an event to an element that does not exist in the DOM, causing a `TypeError`. This is likely due to a typo in a selector or an element being removed or renamed without updating the corresponding script.", 
      error: 'AI summarization failed. Displaying a sample summary.' 
    };
  }
}
