export type Status = "OK" | "ERROR" | "MONITORING";

export type ErrorType = "NOT_FOUND" | "SERVER_ERROR" | "CLIENT_ERROR" | "PERFORMANCE";

export type ErrorReport = {
  id: string;
  type: ErrorType;
  timestamp: string;
  statusCode?: number;
  message: string;
  pageLoadTime?: number; // in milliseconds
  consoleOutput: string;
  pageHtml: string;
};

export type MonitoredRoute = {
  id: string;
  path: string;
  status: Status;
  lastChecked: string;
  report?: ErrorReport;
};
