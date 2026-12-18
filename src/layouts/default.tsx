import { Link } from "@heroui/link";
import { Navbar } from "../components/navbar";
import { useState, useEffect } from "react";
import { Button } from "@heroui/react";
import { HiMenu } from "react-icons/hi";
import { Sidebar } from "../components/sidebar";
import { useAuthStore } from "@/app/shared/auth.store";
import { useLocation } from "react-router-dom";

export default function DefaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, verifyError } = useAuthStore();
  const isAuthenticated = !!user && !verifyError;
  const location = useLocation();

  // Hacer scroll al inicio cuando cambia la ruta
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  return (
    <div className="relative flex min-h-screen flex-col bg-default-100">
      <Navbar />
      <div className="flex flex-1 pt-20">
        {isAuthenticated && (
          <Button
            isIconOnly
            className="fixed bottom-4 right-4 z-40 md:hidden"
            variant="solid"
            onClick={() => setSidebarOpen(true)}
          >
            <HiMenu className="h-7 w-7" />
          </Button>
        )}

        {isAuthenticated && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}

        <div
          className={`flex min-w-0 flex-1 flex-col transition-all ${
            isAuthenticated ? "md:pl-64" : ""
          }`}
        >
          <main className="w-full min-w-0 flex-grow px-4 sm:px-6">
            <div className="mx-auto max-w-7xl">{children}</div>
          </main>
          <footer className="mt-6 flex w-full items-center justify-center border-t border-gray-300 bg-test px-6 py-4 font-semibold">
            <Link className="flex items-center gap-1 text-center text-sm text-current" href="/home">
              <span>
                © Seguimiento Innovación y Competitividad -{" "}
                <strong className="text-success">SENA</strong> Regional Cauca - 2026
              </span>
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
