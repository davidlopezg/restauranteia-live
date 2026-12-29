import { useState } from "react";
import { Outlet } from "react-router";
import { AppSidebar, SidebarToggle } from "@/features/layout/app-sidebar";
import { AppTopbar } from "@/features/layout/app-topbar";
import { WorkflowRibbon } from "@/features/documentation/product-workflow-guide";
import { useIsMobile } from "@/features/layout/use-responsive-sidebar";

// Shell de la app: navegación + recordatorio persistente del ciclo de producto + contenido.
export const Shell = () => {
    const isMobile = useIsMobile();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const openSearch = () => {
        window.alert("Búsqueda global: pendiente de Fase 6.");
    };

    return (
        <div className="flex min-h-dvh bg-primary">
            <AppSidebar
                open={!isMobile || sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex h-14 items-center border-b border-secondary bg-primary px-4 md:hidden">
                    <SidebarToggle onClick={() => setSidebarOpen(true)} />
                </div>
                <AppTopbar onOpenSearch={openSearch} />
                <WorkflowRibbon />
                <main className="flex-1 overflow-y-auto p-4 md:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
