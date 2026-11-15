// Own layout wrapper.
//   - Expo, react-native-safe-area-context: https://docs.expo.dev/versions/v57.0.0/sdk/safe-area-context/

import { ReactNode } from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Height of the template's floating tab bar on web. Adjust if content still
 * hides behind it (see app-tabs.web.tsx).
 */
export const WEB_TAB_BAR_HEIGHT = 40;

interface Props {
    children: ReactNode;
    /** false for screens without the tab bar, e.g. the login screen */
    withTabBar?: boolean;
    className?: string;
}

/** Keeps content clear of the status bar / notch (native) and the top tab bar (web). */
export default function Screen({ children, withTabBar = true, className = "" }: Props) {
    const insets = useSafeAreaInsets();
    const paddingTop = Platform.OS === "web" ? (withTabBar ? WEB_TAB_BAR_HEIGHT : 0) : insets.top;

    return (
        <View className={`flex-1 ${className}`} style={{ paddingTop }}>
            {children}
        </View>
    );
}