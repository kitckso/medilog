// Settings view: appearance, data management, and app version.
import { ChevronRight, Download, Pill, Trash2, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { useTheme } from "next-themes";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Badge } from "@astryxdesign/core/Badge";
import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import packageJson from "../../package.json";

interface SettingsViewProps {
  onExportData: () => void;
  onImportData: (event: ChangeEvent<HTMLInputElement>) => void;
  onClearData: () => void;
}

const SettingsView = ({ onExportData, onImportData, onClearData }: SettingsViewProps) => {
  const importInputRef = useRef<HTMLInputElement>(null);
  const [isClearDataDialogOpen, setClearDataDialogOpen] = useState(false);
  const [isImportDialogOpen, setImportDialogOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  const handleImportConfirm = () => {
    setImportDialogOpen(false);
    importInputRef.current?.click();
  };

  const handleImportOpenChange = (open: boolean) => {
    setImportDialogOpen(open);
    if (!open && importInputRef.current) {
      importInputRef.current.value = "";
    }
  };

  const handleClearDataConfirm = () => {
    onClearData();
    setClearDataDialogOpen(false);
  };

  return (
    <VStack gap={4} paddingBlockEnd={2}>
      <VStack gap={0.5}>
        <Heading level={1}>Settings</Heading>
        <Text type="supporting">Manage your data and application preferences.</Text>
      </VStack>

      <Card padding={3}>
        <VStack gap={2}>
          <VStack gap={0.5}>
            <Heading level={2}>Appearance</Heading>
            <Text type="supporting">Choose how MediLog looks on this screen.</Text>
          </VStack>
          <SegmentedControl
            value={theme ?? "system"}
            onChange={setTheme}
            label="Color theme"
            layout="fill"
            size="sm"
          >
            <SegmentedControlItem value="light" label="Light" />
            <SegmentedControlItem value="system" label="System" />
            <SegmentedControlItem value="dark" label="Dark" />
          </SegmentedControl>
        </VStack>
      </Card>

      <Card padding={3}>
        <VStack gap={2}>
          <VStack gap={0.5}>
            <Heading level={2}>Data</Heading>
            <Text type="supporting">Export, import, or clear your application data.</Text>
          </VStack>

          <List hasDividers density="compact">
            <ListItem
              startContent={<Icon icon={Download} color="accent" />}
              label="Export data"
              description="Save a JSON backup"
              endContent={<Icon icon={ChevronRight} color="secondary" />}
              onClick={onExportData}
            />
            <ListItem
              startContent={<Icon icon={Upload} color="success" />}
              label="Import data"
              description="Restore from a JSON backup"
              endContent={<Icon icon={ChevronRight} color="secondary" />}
              onClick={() => setImportDialogOpen(true)}
            />
            <ListItem
              startContent={<Icon icon={Trash2} color="error" />}
              label="Clear all data"
              description="Delete everything"
              endContent={<Icon icon={ChevronRight} color="secondary" />}
              onClick={() => setClearDataDialogOpen(true)}
            />
          </List>

          <input
            type="file"
            ref={importInputRef}
            accept=".json"
            hidden
            onChange={onImportData}
            aria-label="Import MediLog data file"
          />
        </VStack>
      </Card>

      <Card variant="muted" padding={2}>
        <HStack gap={2} vAlign="center" justify="center">
          <Icon icon={Pill} color="accent" />
          <Text type="label">MediLog</Text>
          <Badge label={`v${packageJson.version}`} />
        </HStack>
      </Card>

      <AlertDialog
        isOpen={isImportDialogOpen}
        onOpenChange={handleImportOpenChange}
        title="Import data?"
        description="Importing data will overwrite all existing medicines and intake records. This action cannot be undone."
        cancelLabel="Cancel"
        actionLabel="Import"
        actionVariant="primary"
        onAction={handleImportConfirm}
      />

      <AlertDialog
        isOpen={isClearDataDialogOpen}
        onOpenChange={setClearDataDialogOpen}
        title="Are you absolutely sure?"
        description="This action cannot be undone. This will permanently delete all your medicines and intake history from this device."
        cancelLabel="Cancel"
        actionLabel="Yes, delete everything"
        actionVariant="destructive"
        onAction={handleClearDataConfirm}
      />
    </VStack>
  );
};

export default SettingsView;
