import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { ToastProvider } from "./components/Toast";
import { useSimulation } from "./hooks/useSimulation";
import { Alerts } from "./pages/Alerts";
import { Logs } from "./pages/Logs";
import { Overview } from "./pages/Overview";
import { Settings } from "./pages/Settings";
import { Threats } from "./pages/Threats";
import { Traffic } from "./pages/Traffic";

type Page = "overview" | "traffic" | "threats" | "alerts" | "logs" | "settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 5000 },
  },
});

function AppInner() {
  const [activePage, setActivePage] = useState<Page>("overview");
  useSimulation();

  const renderPage = () => {
    switch (activePage) {
      case "overview":
        return <Overview />;
      case "traffic":
        return <Traffic />;
      case "threats":
        return <Threats />;
      case "alerts":
        return <Alerts />;
      case "logs":
        return <Logs />;
      case "settings":
        return <Settings />;
      default:
        return <Overview />;
    }
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background: "linear-gradient(135deg, #070B12 0%, #0B1320 100%)",
      }}
    >
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <Header activePage={activePage} onNavigate={setActivePage} />
      <main className="ml-[220px] pt-16">
        <div className="p-6">{renderPage()}</div>
        <footer
          className="px-6 py-4 text-center text-xs"
          style={{ borderTop: "1px solid #1C2A40", color: "#6F819B" }}
        >
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#2F7DFF" }}
          >
            caffeine.ai
          </a>
        </footer>
      </main>
      <ToastProvider />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
    </QueryClientProvider>
  );
}
