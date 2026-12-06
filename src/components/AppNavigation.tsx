// Shared app chrome: brand heading, top bar, and the four-tab bottom nav.
import {
  CalendarDays,
  ListOrdered,
  Moon,
  Pill,
  Settings,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { TopNav, TopNavHeading } from "@astryxdesign/core/TopNav";
import { VStack } from "@astryxdesign/core/VStack";
import type { AppView } from "../types";

const NAV_ITEMS: { view: AppView; label: string; icon: LucideIcon }[] = [
  { view: "record", label: "Record", icon: Pill },
  { view: "history", label: "History", icon: CalendarDays },
  { view: "manage", label: "Manage", icon: ListOrdered },
  { view: "settings", label: "Settings", icon: Settings },
];

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <IconButton
      label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      icon={<Icon icon={isDark ? Sun : Moon} />}
      variant="ghost"
      onClick={() => setTheme(isDark ? "light" : "dark")}
    />
  );
};

export const PageTopNav = () => (
  <TopNav
    label="MediLog"
    heading={<TopNavHeading logo={<Icon icon={Pill} />} heading="MediLog" />}
    endContent={<ThemeToggle />}
  />
);

interface BottomNavProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

/**
 * Floating segmented nav, mirroring the original: one outlined card instead of
 * a full-width bar, with the active tab tinted rather than filled and a
 * compact icon-over-label tab.
 */
export const BottomNav = ({ currentView, onNavigate }: BottomNavProps) => (
  <HStack justify="center" width="100%">
    <Card width="100%" maxWidth={640} padding={1} elevation="low">
      <Grid columns={4} gap={0.5} width="100%">
        {NAV_ITEMS.map(({ view, label, icon }) => {
          const isActive = currentView === view;
          return (
            <ClickableCard
              key={view}
              label={label}
              variant={isActive ? "muted" : "transparent"}
              padding={1.5}
              onClick={() => onNavigate(view)}
              aria-current={isActive ? "page" : undefined}
            >
              <VStack gap={0.5} align="center">
                <Icon icon={icon} color={isActive ? "accent" : "secondary"} />
                <Text size="xsm" weight="medium" color={isActive ? "accent" : "secondary"}>
                  {label}
                </Text>
              </VStack>
            </ClickableCard>
          );
        })}
      </Grid>
    </Card>
  </HStack>
);
