// History view: searchable list of doses grouped by day, plus a calendar
// picker that shows one day's records at a time.
import { CalendarDays, ListOrdered, Pencil, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Calendar } from "@astryxdesign/core/Calendar";
import type { ISODateString } from "@astryxdesign/core/Calendar";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { List, ListItem } from "@astryxdesign/core/List";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import {
  filterRecordsByLocalDay,
  formatDateHeader,
  formatLongDate,
  formatTimeOfDay,
  parseLocalDateTime,
  sortRecordsByTimestampDesc,
} from "../lib/dateUtils";
import { filterRecordsByQuery } from "../lib/recordFilters";
import type { IntakeRecord } from "../types";
import EditRecordDialog from "./EditRecordDialog";

interface HistoryViewProps {
  records: IntakeRecord[];
  onDeleteRecord: (id: string) => void;
  onRestoreRecord: (record: IntakeRecord) => void;
  onUpdateRecord: (id: string, timestamp: number, details?: string) => void;
}

type ViewMode = "list" | "calendar";

const HistoryView = ({
  records,
  onDeleteRecord,
  onRestoreRecord,
  onUpdateRecord,
}: HistoryViewProps) => {
  const showToast = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedDate, setSelectedDate] = useState<ISODateString | null>(null);
  const [query, setQuery] = useState("");
  const [editingRecord, setEditingRecord] = useState<IntakeRecord | null>(null);

  const sortedRecords = useMemo(() => sortRecordsByTimestampDesc(records), [records]);

  const filteredRecords = useMemo(
    () => filterRecordsByQuery(sortedRecords, query),
    [sortedRecords, query],
  );

  const groups = useMemo(() => {
    const result: { header: string; records: IntakeRecord[] }[] = [];
    for (const record of filteredRecords) {
      const header = formatDateHeader(record.timestamp);
      const last = result[result.length - 1];
      if (last && last.header === header) {
        last.records.push(record);
      } else {
        result.push({ header, records: [record] });
      }
    }
    return result;
  }, [filteredRecords]);

  const selectedDateAsDate = useMemo(
    () => (selectedDate ? new Date(parseLocalDateTime(selectedDate, "12:00")) : null),
    [selectedDate],
  );

  const recordsForSelectedDate = useMemo(
    () => (selectedDateAsDate ? filterRecordsByLocalDay(filteredRecords, selectedDateAsDate) : []),
    [filteredRecords, selectedDateAsDate],
  );

  const handleDelete = (record: IntakeRecord) => {
    const recordCopy = { ...record };
    onDeleteRecord(record.id);

    // The dismiss handle is assigned before the button can be pressed, so the
    // undo action closes its own toast.
    let dismiss = () => {};
    dismiss = showToast({
      body: `"${record.medicineName}" deleted`,
      autoHideDuration: 6000,
      endContent: (
        <Button
          label="Undo"
          variant="ghost"
          size="sm"
          onClick={() => {
            onRestoreRecord(recordCopy);
            dismiss();
          }}
        />
      ),
    });
  };

  const renderRecordList = (list: IntakeRecord[]) => (
    <List hasDividers>
      {list.map((record) => (
        <ListItem
          key={record.id}
          itemKey={record.id}
          startContent={
            <Text type="supporting" hasTabularNumbers>
              {formatTimeOfDay(record.timestamp)}
            </Text>
          }
          label={record.medicineName}
          description={record.details}
          endContent={
            <HStack gap={1}>
              <IconButton
                label={`Edit record for ${record.medicineName}`}
                icon={<Icon icon={Pencil} />}
                variant="ghost"
                size="sm"
                onClick={() => setEditingRecord(record)}
              />
              <IconButton
                label={`Delete record for ${record.medicineName}`}
                icon={<Icon icon={Trash2} color="error" />}
                variant="ghost"
                size="sm"
                onClick={() => handleDelete(record)}
              />
            </HStack>
          }
        />
      ))}
    </List>
  );

  const renderListView = () => {
    if (sortedRecords.length === 0) {
      return (
        <EmptyState
          title="No intake history yet"
          description="Start recording your medications to see them here."
          icon={<Icon icon={CalendarDays} size="lg" />}
        />
      );
    }

    if (filteredRecords.length === 0) {
      return (
        <EmptyState
          title="No matching records"
          description="Try a different search term."
          icon={<Icon icon={Search} size="lg" />}
        />
      );
    }

    return (
      <VStack gap={5}>
        {groups.map((group) => (
          <VStack key={group.header} gap={2}>
            <Text type="label" color="secondary">
              {group.header}
            </Text>
            {renderRecordList(group.records)}
          </VStack>
        ))}
      </VStack>
    );
  };

  const renderCalendarView = () => (
    <VStack gap={4}>
      <Calendar value={selectedDate} onChange={(value) => setSelectedDate(value)} />
      {selectedDateAsDate ? (
        <VStack gap={2}>
          <Heading level={2}>Records for {formatLongDate(selectedDateAsDate)}</Heading>
          {recordsForSelectedDate.length > 0 ? (
            renderRecordList(recordsForSelectedDate)
          ) : (
            <Text type="supporting">No records for this day.</Text>
          )}
        </VStack>
      ) : (
        <Text type="supporting">Select a day to see its records.</Text>
      )}
    </VStack>
  );

  return (
    <VStack gap={5} paddingBlockEnd={2}>
      <VStack gap={1}>
        <Heading level={1}>History</Heading>
        <Text type="supporting">View and manage your medication records.</Text>
      </VStack>

      {sortedRecords.length > 0 && (
        <TextInput
          type="search"
          label="Search intake records"
          isLabelHidden
          startIcon={Search}
          hasClear
          value={query}
          onChange={setQuery}
          placeholder="Search by medicine or details"
        />
      )}

      <SegmentedControl
        value={viewMode}
        onChange={(value) => setViewMode(value as ViewMode)}
        label="History view"
        layout="fill"
        size="sm"
      >
        <SegmentedControlItem value="list" label="List" icon={<Icon icon={ListOrdered} />} />
        <SegmentedControlItem
          value="calendar"
          label="Calendar"
          icon={<Icon icon={CalendarDays} />}
        />
      </SegmentedControl>

      {viewMode === "list" ? renderListView() : renderCalendarView()}

      <EditRecordDialog
        record={editingRecord}
        onOpenChange={(open) => {
          if (!open) setEditingRecord(null);
        }}
        onSave={(id, timestamp, details) => {
          onUpdateRecord(id, timestamp, details);
          setEditingRecord(null);
        }}
      />
    </VStack>
  );
};

export default HistoryView;
