import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import { BottomNav, PageTopNav } from "./components/AppNavigation";
import HistoryView from "./components/HistoryView";
import ManageMedicinesView from "./components/ManageMedicinesView";
import RecordView from "./components/RecordView";
import SettingsView from "./components/SettingsView";
import * as storageService from "./services/storageService";
import type { AppView, IntakeRecord, MedicineItem } from "./types";

const App = () => {
  const showToast = useToast();
  const [medicines, setMedicines] = useState<MedicineItem[]>([]);
  const [intakeRecords, setIntakeRecords] = useState<IntakeRecord[]>([]);
  const [currentView, setCurrentView] = useState<AppView>("record");
  const [isLoading, setIsLoading] = useState(true);

  // Refs mirror the latest lists so event handlers can compute the next value
  // and persist it without putting side effects inside a state updater.
  const medicinesRef = useRef<MedicineItem[]>([]);
  const intakeRecordsRef = useRef<IntakeRecord[]>([]);

  useEffect(() => {
    const storedMedicines = storageService.getMedicines();
    const storedRecords = storageService.getIntakeRecords();
    medicinesRef.current = storedMedicines;
    intakeRecordsRef.current = storedRecords;
    setMedicines(storedMedicines);
    setIntakeRecords(storedRecords);
    setIsLoading(false);
  }, []);

  // State + storage are updated together in one place, from the event handler.
  const commitMedicines = useCallback(
    (updated: MedicineItem[]) => {
      medicinesRef.current = updated;
      setMedicines(updated);
      if (!storageService.saveMedicines(updated)) {
        showToast({
          type: "error",
          body: "Couldn't save your changes - storage may be full or unavailable.",
        });
      }
    },
    [showToast],
  );

  const commitIntakeRecords = useCallback(
    (updated: IntakeRecord[]) => {
      intakeRecordsRef.current = updated;
      setIntakeRecords(updated);
      if (!storageService.saveIntakeRecords(updated)) {
        showToast({
          type: "error",
          body: "Couldn't save your changes - storage may be full or unavailable.",
        });
      }
    },
    [showToast],
  );

  const handleNavigate = useCallback((view: AppView) => {
    setCurrentView(view);
  }, []);

  const handleAddMedicine = useCallback(
    (name: string) => {
      commitMedicines(storageService.addMedicineItem(medicinesRef.current, name));
    },
    [commitMedicines],
  );

  const handleDeleteMedicine = useCallback(
    (id: string) => {
      commitMedicines(storageService.deleteMedicineItem(medicinesRef.current, id));
    },
    [commitMedicines],
  );

  const handleRecordIntake = useCallback(
    (medicineId: string, medicineName: string, timestamp: number, details?: string) => {
      commitIntakeRecords(
        storageService.addIntakeRecordItem(
          intakeRecordsRef.current,
          medicineId,
          medicineName,
          timestamp,
          details,
        ),
      );
    },
    [commitIntakeRecords],
  );

  const handleReorderMedicines = useCallback(
    (newOrder: MedicineItem[]) => {
      commitMedicines(newOrder);
    },
    [commitMedicines],
  );

  const handleDeleteRecord = useCallback(
    (id: string) => {
      commitIntakeRecords(storageService.deleteIntakeRecordItem(intakeRecordsRef.current, id));
    },
    [commitIntakeRecords],
  );

  const handleRestoreRecord = useCallback(
    (record: IntakeRecord) => {
      commitIntakeRecords(storageService.restoreIntakeRecord(intakeRecordsRef.current, record));
    },
    [commitIntakeRecords],
  );

  const handleUpdateRecord = useCallback(
    (id: string, timestamp: number, details?: string) => {
      commitIntakeRecords(
        storageService.updateIntakeRecordItem(intakeRecordsRef.current, id, { timestamp, details }),
      );
      showToast({ body: "Record updated", autoHideDuration: 2200 });
    },
    [commitIntakeRecords, showToast],
  );

  const handleRestoreMedicine = useCallback(
    (medicine: MedicineItem) => {
      commitMedicines(storageService.restoreMedicineItem(medicinesRef.current, medicine));
    },
    [commitMedicines],
  );

  const handleExportData = useCallback(() => {
    storageService.exportData();
    showToast({ body: "Data exported successfully!", autoHideDuration: 2500 });
  }, [showToast]);

  const handleImportData = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) {
        showToast({ body: "No file selected." });
        return;
      }
      const result = await storageService.importData(file);
      if (result.success && result.medicines && result.intakeRecords) {
        commitMedicines(result.medicines);
        commitIntakeRecords(result.intakeRecords);
        showToast({ body: "Data imported successfully!", autoHideDuration: 2500 });
      } else {
        showToast({ type: "error", body: `Import failed: ${result.error}` });
      }
      event.target.value = "";
    },
    [commitMedicines, commitIntakeRecords, showToast],
  );

  const handleClearData = useCallback(() => {
    // Persist first; only clear in-memory state once the wipe actually stuck,
    // otherwise the UI would look empty while storage still holds the data.
    if (!storageService.clearAllData()) {
      showToast({
        type: "error",
        body: "Couldn't clear data - storage may be full or unavailable.",
      });
      return;
    }
    medicinesRef.current = [];
    intakeRecordsRef.current = [];
    setMedicines([]);
    setIntakeRecords([]);
    showToast({ body: "All data cleared successfully!", autoHideDuration: 2500 });
  }, [showToast]);

  const renderView = () => {
    if (isLoading) {
      return (
        <VStack gap={5}>
          <VStack gap={2}>
            <Skeleton width={150} height={30} radius={2} />
            <Skeleton width={210} height={16} radius={2} />
          </VStack>
          <Skeleton height={36} radius="rounded" />
          <VStack gap={2}>
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} height={64} radius={3} index={index} />
            ))}
          </VStack>
        </VStack>
      );
    }

    switch (currentView) {
      case "record":
        return (
          <RecordView
            medicines={medicines}
            records={intakeRecords}
            onRecordIntake={handleRecordIntake}
            onNavigateToManage={() => setCurrentView("manage")}
          />
        );
      case "history":
        return (
          <HistoryView
            records={intakeRecords}
            onDeleteRecord={handleDeleteRecord}
            onRestoreRecord={handleRestoreRecord}
            onUpdateRecord={handleUpdateRecord}
          />
        );
      case "manage":
        return (
          <ManageMedicinesView
            medicines={medicines}
            onAddMedicine={handleAddMedicine}
            onDeleteMedicine={handleDeleteMedicine}
            onReorderMedicines={handleReorderMedicines}
            onRestoreMedicine={handleRestoreMedicine}
          />
        );
      case "settings":
        return (
          <SettingsView
            onExportData={handleExportData}
            onImportData={handleImportData}
            onClearData={handleClearData}
          />
        );
      default:
        return (
          <RecordView
            medicines={medicines}
            records={intakeRecords}
            onRecordIntake={handleRecordIntake}
            onNavigateToManage={() => setCurrentView("manage")}
          />
        );
    }
  };

  return (
    <AppShell height="fill" variant="elevated" topNav={<PageTopNav />} contentPadding={0}>
      <Layout
        height="fill"
        contentWidth={640}
        content={<LayoutContent padding={4}>{renderView()}</LayoutContent>}
        footer={
          <LayoutFooter padding={1.5}>
            <BottomNav currentView={currentView} onNavigate={handleNavigate} />
          </LayoutFooter>
        }
      />
    </AppShell>
  );
};

export default App;
