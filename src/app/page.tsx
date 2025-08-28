"use client";

import * as React from "react";
import { format, formatDistanceToNow } from "date-fns";
import type { MonitoredRoute, ErrorReport, ErrorType } from "@/lib/types";
import { getMockErrorReportsForRoutes } from "@/lib/data";
import { getErrorSummary } from "@/app/actions";
import { extractRoutes } from "@/ai/flows/extract-routes-flow";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Icons } from "@/components/icons";

const errorTypeDetails: Record<ErrorType, { icon: React.FC<React.SVGProps<SVGSVGElement>>; name: string; }> = {
  NOT_FOUND: { icon: Icons.NotFoundError, name: "Not Found" },
  SERVER_ERROR: { icon: Icons.ServerError, name: "Server Error" },
  CLIENT_ERROR: { icon: Icons.ClientError, name: "Client-side Error" },
  PERFORMANCE: { icon: Icons.Performance, name: "Performance Issue" },
};

export default function HomePage() {
  const [baseUrl, setBaseUrl] = React.useState("https://example.com");
  const [routes, setRoutes] = React.useState<MonitoredRoute[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isStarted, setIsStarted] = React.useState(false);
  const [selectedReport, setSelectedReport] = React.useState<ErrorReport | null>(null);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isSummarizing, setIsSummarizing] = React.useState(false);
  const [summary, setSummary] = React.useState<string | null>(null);
  const { toast } = useToast();

  const handleStartMonitoring = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!baseUrl) {
      toast({
        variant: "destructive",
        title: "Invalid URL",
        description: "Please enter a valid base URL to begin monitoring.",
      });
      return;
    }
    
    setIsLoading(true);
    setIsStarted(true);
    setRoutes([]);

    try {
      const { routes: extractedRoutes } = await extractRoutes({ baseUrl });
      const monitoredRoutes = getMockErrorReportsForRoutes(extractedRoutes);
      setRoutes(monitoredRoutes);
       toast({
        title: "Monitoring Started",
        description: `Now monitoring all discovered routes for ${baseUrl}.`,
      });
    } catch(e) {
        toast({
            variant: 'destructive',
            title: 'Failed to Fetch Routes',
            description: 'Could not fetch routes from the provided URL. Please check the URL and try again.',
        });
        setIsStarted(false);
    } finally {
        setIsLoading(false);
    }
  };
  
  const handleViewReport = (report: ErrorReport) => {
    setSelectedReport(report);
    setSummary(null);
    setIsDialogOpen(true);
  };
  
  const handleGenerateSummary = async () => {
    if (!selectedReport) return;
    setIsSummarizing(true);
    setSummary(null);
    
    const result = await getErrorSummary({
        route: routes.find(r => r.report?.id === selectedReport.id)?.path || 'Unknown',
        errorType: selectedReport.type,
        timestamp: selectedReport.timestamp,
        pageHtml: selectedReport.pageHtml,
        consoleErrors: selectedReport.consoleOutput,
    });
    
    setIsSummarizing(false);
    if(result.error) {
        toast({
            variant: 'destructive',
            title: 'AI Summary Failed',
            description: result.error,
        });
    }
    setSummary(result.summary);
  };

  const renderStatus = (route: MonitoredRoute) => {
    switch (route.status) {
      case "OK":
        return <Badge variant="secondary" className="bg-green-500/10 text-green-400 border-green-500/20 hover:bg-green-500/20"><Icons.Ok className="mr-1 h-3 w-3" />OK</Badge>;
      case "ERROR":
        return <Badge variant="destructive" className="bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20"><Icons.Error className="mr-1 h-3 w-3" />Error</Badge>;
      case "MONITORING":
        return <Badge variant="default" className="bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20"><Icons.Monitoring className="mr-1 h-3 w-3 animate-spin" />Monitoring</Badge>;
    }
  };

  const ErrorDetailItem = ({ label, value, icon: Icon }: { label: string; value?: string | number; icon?: React.FC<React.SVGProps<SVGSVGElement>>; }) => (
    value ? <div className="flex items-start">
      {Icon && <Icon className="h-4 w-4 mr-2 mt-0.5 text-muted-foreground" />}
      <span className="font-semibold">{label}:</span>
      <span className="ml-2 text-muted-foreground">{value}</span>
    </div> : null
  );

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 border-b border-border/40">
        <div className="container mx-auto flex items-center gap-2">
            <Icons.Logo className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold tracking-tight">WebWatch</h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="grid gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Website Monitoring</CardTitle>
              <CardDescription>Enter a base URL to start monitoring its pages for errors and performance issues.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStartMonitoring} className="flex flex-col sm:flex-row gap-2">
                <Input
                  type="url"
                  placeholder="https://your-website.com"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  disabled={isLoading}
                  className="max-w-md"
                />
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Icons.Loading className="mr-2 h-4 w-4 animate-spin" />}
                  {isStarted ? "Refresh Monitoring" : "Start Monitoring"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {isStarted && (
            <Card>
              <CardHeader>
                <CardTitle>Monitored Routes</CardTitle>
                <CardDescription>Real-time status of all discovered routes for {baseUrl}.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead className="hidden md:table-cell">Last Checked</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i}>
                          <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-3/4" /></TableCell>
                          <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-1/2" /></TableCell>
                          <TableCell className="text-right"><Skeleton className="h-8 w-24 ml-auto" /></TableCell>
                        </TableRow>
                      ))
                    ) : routes.length > 0 ? (
                      routes.map((route) => (
                        <TableRow key={route.id}>
                          <TableCell>{renderStatus(route)}</TableCell>
                          <TableCell className="font-medium">{route.path}</TableCell>
                          <TableCell className="hidden md:table-cell text-muted-foreground">
                            {formatDistanceToNow(new Date(route.lastChecked), { addSuffix: true })}
                          </TableCell>
                          <TableCell className="text-right">
                            {route.status === "ERROR" && route.report && (
                              <Button variant="outline" size="sm" onClick={() => handleViewReport(route.report!)}>
                                View Report
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                          No routes found at the provided URL.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl">
          <ScrollArea className="max-h-[80vh]">
            <div className="p-6">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2 text-2xl">
                      {selectedReport && errorTypeDetails[selectedReport.type].icon({ className: "h-6 w-6" })}
                      {selectedReport && errorTypeDetails[selectedReport.type].name} Report
                  </DialogTitle>
                  <DialogDescription>
                    Detailed error report for route: {routes.find(r => r.report?.id === selectedReport?.id)?.path}
                  </DialogDescription>
                </DialogHeader>

                <div className="my-6 space-y-4">
                  <h3 className="font-semibold text-lg flex items-center"><Icons.Bot className="mr-2 h-5 w-5"/> AI Summary</h3>
                  {isSummarizing && (
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                  )}
                  {summary && (
                    <p className="text-sm text-muted-foreground bg-secondary/50 p-4 rounded-md border">{summary}</p>
                  )}
                  {!isSummarizing && !summary && (
                    <div className="flex items-center justify-center p-4 border-2 border-dashed rounded-lg">
                      <Button onClick={handleGenerateSummary} variant="ghost" className="text-accent-foreground hover:text-accent-foreground hover:bg-accent/80 bg-accent">
                          <Icons.Sparkles className="mr-2 h-4 w-4" />
                          Generate AI Summary
                      </Button>
                    </div>
                  )}
                </div>
                
                <div className="space-y-6">
                    <div>
                        <h3 className="font-semibold text-lg mb-2">Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm">
                            <ErrorDetailItem label="Timestamp" value={selectedReport ? format(new Date(selectedReport.timestamp), "PPP p") : ''} />
                            <ErrorDetailItem label="Status Code" value={selectedReport?.statusCode} />
                            <ErrorDetailItem label="Page Load" value={selectedReport?.pageLoadTime ? `${selectedReport.pageLoadTime} ms` : undefined} />
                        </div>
                        <div className="text-sm mt-2">
                            <span className="font-semibold">Message:</span>
                            <p className="text-muted-foreground mt-1">{selectedReport?.message}</p>
                        </div>
                    </div>

                    <div>
                        <h3 className="font-semibold text-lg mb-2">Console Output</h3>
                        <pre className="bg-secondary/50 p-4 rounded-md text-xs overflow-x-auto">
                            <code>{selectedReport?.consoleOutput}</code>
                        </pre>
                    </div>

                    <div>
                        <h3 className="font-semibold text-lg mb-2">Page HTML Snapshot</h3>
                        <pre className="bg-secondary/50 p-4 rounded-md text-xs max-h-60 overflow-auto">
                            <code>{selectedReport?.pageHtml}</code>
                        </pre>
                    </div>
                </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
