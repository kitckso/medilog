import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { HStack } from "@astryxdesign/core/HStack";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TimeInput } from "@astryxdesign/core/TimeInput";
import type { ISOTimeString } from "@astryxdesign/core/TimeInput";
import { VStack } from "@astryxdesign/core/VStack";
import { formatTimeForInput, parseLocalDateTime, toLocalDateKey } from "../lib/dateUtils";
import type { IntakeRecord } from "../types";

interface EditRecordDialogProps {
  record: IntakeRecord | null;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, timestamp: number, details?: string) => void;
}

interface EditRecordFormProps {
  record: IntakeRecord;
  onSave: (id: string, timestamp: number, details?: string) => void;
  onCancel: () => void;
}

const EditRecordForm = ({ record, onSave, onCancel }: EditRecordFormProps) => {
  const [date, setDate] = useState<ISODateString>(
    () => toLocalDateKey(new Date(record.timestamp)) as ISODateString,
  );
  const [time, setTime] = useState<ISOTimeString>(
    () => formatTimeForInput(new Date(record.timestamp)) as ISOTimeString,
  );
  const [details, setDetails] = useState(record.details ?? "");

  const timestamp = parseLocalDateTime(date, time);
  const isValid = Boolean(date) && Boolean(time) && !Number.isNaN(timestamp);

  return (
    <Layout
      height="auto"
      header={
        <DialogHeader
          title="Edit record"
          subtitle={`Update the date, time, or details for ${record.medicineName}.`}
          onOpenChange={onCancel}
        />
      }
      content={
        <LayoutContent isScrollable={false} padding={3}>
          <VStack gap={3}>
            {/* Side by side, the fields keep their intrinsic widths and
                collide on narrow dialogs, so each gets a full-width row. */}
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
              label="Details"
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
              label="Save"
              variant="primary"
              isDisabled={!isValid}
              onClick={() => onSave(record.id, timestamp, details)}
            />
          </HStack>
        </LayoutFooter>
      }
    />
  );
};

const EditRecordDialog = ({ record, onOpenChange, onSave }: EditRecordDialogProps) => (
  <Dialog isOpen={record !== null} onOpenChange={onOpenChange} width={400} purpose="form">
    {record ? (
      <EditRecordForm
        key={record.id}
        record={record}
        onSave={onSave}
        onCancel={() => onOpenChange(false)}
      />
    ) : null}
  </Dialog>
);

export default EditRecordDialog;
