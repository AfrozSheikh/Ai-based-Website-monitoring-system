import type { LucideProps } from 'lucide-react';
import {
  Monitor,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ServerCrash,
  FileQuestion,
  Code,
  Timer,
  CircleDashed,
  Sparkles,
  Bot
} from 'lucide-react';

export const Icons = {
  Logo: (props: LucideProps) => <Monitor {...props} />,
  Ok: (props: LucideProps) => <CheckCircle2 {...props} />,
  Error: (props: LucideProps) => <AlertTriangle {...props} />,
  Monitoring: (props: LucideProps) => <CircleDashed {...props} />,
  Loading: (props: LucideProps) => <Loader2 {...props} />,
  ServerError: (props: LucideProps) => <ServerCrash {...props} />,
  NotFoundError: (props: LucideProps) => <FileQuestion {...props} />,
  ClientError: (props: LucideProps) => <Code {...props} />,
  Performance: (props: LucideProps) => <Timer {...props} />,
  Sparkles: (props: LucideProps) => <Sparkles {...props} />,
  Bot: (props: LucideProps) => <Bot {...props} />,
};
