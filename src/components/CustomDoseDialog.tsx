import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { Selector } from "@astryxdesign/core/Selector";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TimeInput } from "@astryxdesign/core/TimeInput";
import type { ISOTimeString } from "@astryxdesign/core/TimeInput";
import { VStack } from "@astryxdesign/core/VStack";
import { formatTimeForInput, parseLocalDateTime, toLocalDateKey } from "../lib/dateUtils";
import type { MedicineItem } from "../types";

interface CustomDoseDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  medicines: MedicineItem[];
  onSave: (medicine: MedicineItem, timestamp: number, details?: string) => void;
}

interface CustomDoseFormProps {
  medicines: MedicineItem[];
  onSave: (medicine: MedicineItem, timestamp: number, details?: string) => void;
  onCancel: () => void;
}

/**
 * Mounted only while the dialog is open, so its "now" defaults are fresh
 * without a reset effect.
 */
const CustomDoseForm = ({ medicines, onSave, onCancel }: CustomDoseFormProps) => {
  const [medicineId, setMedicineId] = useState(medicines[0]?.id ?? "");
  const [date, setDate] = useState<ISODateString>(
    () => toLocalDateKey(new Date()) as ISODateString,
  );
  const [time, setTime] = useState<ISOTimeString>(
    () => formatTimeForInput(new Date()) as ISOTimeString,
  );
  const [details, setDetails] = useState("");

  const handleSave = () => {
    const medicine = medicines.find((item) => item.id === medicineId);
    const timestamp = parseLocalDateTime(date, time);
    if (!medicine || Number.isNaN(timestamp)) return;
    onSave(medicine, timestamp, details.trim() || undefined);
    onCancel();
  };

  return (
    <Layout
      height="auto"
      header={
        <DialogHeader
          title="Custom dose"
          subtitle="Log a dose with an exact date, time, or note."
          onOpenChange={onCancel}
        />
      }
      content={
        <LayoutContent isScrollable={false} padding={3}>
          <VStack gap={3}>
            <Selector
              label="Medicine"
              options={medicines.map((medicine) => ({
                value: medicine.id,
                label: medicine.name,
              }))}
              value={medicineId}
              onChange={(value) => setMedicineId(value)}
            />
            {/* Side by side, the two fields keep their intrinsic widths and
                collide in the narrow dialog, so each gets a full-width row. */}
            <VStack gap={2}>
              <DateInput
                label="Date"
                format="date"
                size="sm"
                value={date}
                onChange={(value) => value && setDate(value)}
              />
              <TimeInput
                label="Time"
                size="sm"
                value={time}
                onChange={(value) => value && setTime(value)}
              />
            </VStack>
            <TextInput
              label="Note"
              isOptional
              value={details}
              onChange={setDetails}
              placeholder="e.g. 500mg"
            />
          </VStack>
        </LayoutContent>
      }
      footer={
        <LayoutFooter hasDivider padding={3}>
          <HStack gap={2} justify="end">
            <Button label="Cancel" variant="ghost" onClick={onCancel} />
            <Button
              label="Save dose"
              variant="primary"
              icon={<Icon icon={Plus} />}
              onClick={handleSave}
            />
          </HStack>
        </LayoutFooter>
      }
    />
  );
};

const CustomDoseDialog = ({ isOpen, onOpenChange, medicines, onSave }: CustomDoseDialogProps) => (
  <Dialog isOpen={isOpen} onOpenChange={onOpenChange} width={400} purpose="form">
    {isOpen ? (
      <CustomDoseForm medicines={medicines} onSave={onSave} onCancel={() => onOpenChange(false)} />
    ) : null}
  </Dialog>
);

export default CustomDoseDialog;
