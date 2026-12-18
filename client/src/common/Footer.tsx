import { Send } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-16 border-t border-border/70">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
        <p className="font-semibold text-foreground">Aura Farming</p>
        <a
          href="https://t.me"
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-md transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <Send className="size-4" aria-hidden="true" />
          Telegram
        </a>
      </div>
    </footer>
  );
};

export default Footer;
