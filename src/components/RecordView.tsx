// Record view: the one-screen logging surface. Medicines sit at the top as
// rounded tiles so a dose is always one tap away, with the time chips above.
import { CalendarClock, Check, Pill, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { List, ListItem } from "@astryxdesign/core/List";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import {
  filterRecordsByToday,
  formatCompactDate,
  formatTimeOfDay,
  getStreakDays,
  sortRecordsByTimestampDesc,
} from "../lib/dateUtils";
import type { IntakeRecord, MedicineItem } from "../types";
import CustomDoseDialog from "./CustomDoseDialog";

interface RecordViewProps {
  medicines: MedicineItem[];
  records: IntakeRecord[];
  onRecordIntake: (
    medicineId: string,
    medicineName: string,
    timestamp: number,
    details?: string,
  ) => void;
  onNavigateToManage: () => void;
}

/** Quick offsets for the "when did you take it" chips (minutes back from now). */
const TIME_OPTIONS = [
  { label: "Now", minutes: 0, description: "Now" },
  { label: "15m", minutes: 15, description: "15 minutes ago" },
  { label: "30m", minutes: 30, description: "30 minutes ago" },
  { label: "1h", minutes: 60, description: "1 hour ago" },
  { label: "2h", minutes: 120, description: "2 hours ago" },
] as const;

// Module scope keeps the clock read out of render; only called from handlers.
const timestampForOffset = (minutes: number): number => Date.now() - minutes * 60_000;

const RecordView = ({
  medicines,
  records,
  onRecordIntake,
  onNavigateToManage,
}: RecordViewProps) => {
  const showToast = useToast();
  const [offsetMinutes, setOffsetMinutes] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  const today = filterRecordsByToday(records);
  const todayIds = new Set(today.map((record) => record.id));

  const takenToday = new Map<string, number>();
  for (const record of sortRecordsByTimestampDesc(today)) {
    takenToday.set(record.medicineId, record.timestamp);
  }

  const streak = getStreakDays(records);
  const recent = sortRecordsByTimestampDesc(records).slice(0, 5);

  const handleLog = (medicine: MedicineItem) => {
    onRecordIntake(medicine.id, medicine.name, timestampForOffset(offsetMinutes));
    const offset = TIME_OPTIONS.find((option) => option.minutes === offsetMinutes)?.description;
    showToast({
      body: offsetMinutes ? `${medicine.name} logged (${offset})` : `${medicine.name} logged`,
      autoHideDuration: 2200,
    });
  };

  return (
    <VStack gap={5} paddingBlockEnd={2}>
      <VStack gap={1}>
        <Heading level={1}>Today</Heading>
        <Text type="supporting">
          {takenToday.size} of {medicines.length} taken
          {streak > 0 ? ` · ${streak}-day streak` : ""}
        </Text>
      </VStack>

      <VStack gap={2}>
        <Text type="label">When did you take it?</Text>
        <SegmentedControl
          value={String(offsetMinutes)}
          onChange={(value) => setOffsetMinutes(Number(value))}
          label="When did you take it"
          layout="fill"
          size="sm"
        >
          {TIME_OPTIONS.map((option) => (
            <SegmentedControlItem
              key={option.minutes}
              value={String(option.minutes)}
              label={option.label}
            />
          ))}
        </SegmentedControl>
      </VStack>

      {medicines.length === 0 ? (
        <EmptyState
          title="No medicines yet"
          description="Add your first medicine to start logging doses."
          icon={<Icon icon={Pill} size="lg" />}
          actions={
            <Button
              label="Add medicines"
              variant="primary"
              icon={<Icon icon={Plus} />}
              onClick={onNavigateToManage}
            />
          }
        />
      ) : (
        <VStack gap={2}>
          <Text type="label">Your medicines</Text>
          <Grid columns={2} gap={2}>
            {medicines.map((medicine) => {
              const takenAt = takenToday.get(medicine.id);
              const isTaken = takenAt !== undefined;
              return (
                <ClickableCard
                  key={medicine.id}
                  label={isTaken ? `${medicine.name}, log another dose` : `Log ${medicine.name}`}
                  variant={isTaken ? "green" : "default"}
                  elevation="low"
                  padding={3}
                  onClick={() => handleLog(medicine)}
                >
                  <VStack gap={1} align="center">
                    <Icon
                      icon={isTaken ? Check : Pill}
                      size="md"
                      color={isTaken ? "accent" : "secondary"}
                    />
                    <Text size="sm" weight="medium" justify="center" maxLines={2}>
                      {medicine.name}
                    </Text>
                    <Text size="xsm" color={isTaken ? "accent" : "secondary"} justify="center">
                      {isTaken ? `Taken ${formatTimeOfDay(takenAt)}` : "Tap to log"}
                    </Text>
                  </VStack>
                </ClickableCard>
              );
            })}
          </Grid>
        </VStack>
      )}

      <HStack justify="center">
        <Button
          label="Custom dose…"
          variant="ghost"
          size="sm"
          icon={<Icon icon={CalendarClock} />}
          isDisabled={medicines.length === 0}
          onClick={() => setDialogOpen(true)}
        />
      </HStack>

      <Divider />

      <VStack gap={2}>
        <Heading level={2}>Recent</Heading>
        {recent.length === 0 ? (
          <Text type="supporting">Nothing logged yet — tap a medicine above.</Text>
        ) : (
          <List hasDividers density="compact">
            {recent.map((record) => (
              <ListItem
                key={record.id}
                itemKey={record.id}
                startContent={
                  <Text type="supporting" hasTabularNumbers>
                    {todayIds.has(record.id)
                      ? formatTimeOfDay(record.timestamp)
                      : `${formatCompactDate(record.timestamp)} · ${formatTimeOfDay(record.timestamp)}`}
                  </Text>
                }
                label={record.medicineName}
                description={record.details}
                endContent={<Icon icon={Check} color="success" />}
              />
            ))}
          </List>
        )}
      </VStack>

      <CustomDoseDialog
        isOpen={dialogOpen}
        onOpenChange={setDialogOpen}
        medicines={medicines}
        onSave={(medicine, timestamp, details) => {
          onRecordIntake(medicine.id, medicine.name, timestamp, details);
          showToast({ body: "Intake recorded successfully!", autoHideDuration: 2200 });
        }}
      />
    </VStack>
  );
};

export default RecordView;
