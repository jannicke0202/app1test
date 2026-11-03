import { MockLocationId } from "@/constants/mockLocations";
import { createContext, ReactNode, useContext, useState } from "react";

interface MockLocationContextValue {
    enabled: boolean;
    selectedId: MockLocationId;
    setEnabled: (enabled: boolean) => void;
    setSelectedId: (id: MockLocationId) => void;
}

const MockLocationContext = createContext<MockLocationContextValue | undefined>(undefined);

export function MockLocationProvider({ children }: { children: ReactNode }) {
    const [enabled, setEnabled] = useState(false);
    const [selectedId, setSelectedId] = useState<MockLocationId>("inside");

    return (
        <MockLocationContext.Provider value={{ enabled, selectedId, setEnabled, setSelectedId }}>
            {children}
        </MockLocationContext.Provider>
    );
}

export function useMockLocation() {
    const context = useContext(MockLocationContext);
    if (!context) throw new Error("useMockLocation must be used inside <MockLocationProvider>");
    return context;
}