// Manage view: add medicines, reorder them with Astryx's reorder handle, and
// delete with an undo toast.
import { Pill, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { createReorderable } from "@astryxdesign/core";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useToast } from "@astryxdesign/core/Toast";
import { VStack } from "@astryxdesign/core/VStack";
import { validateMedicineName } from "../lib/validation";
import type { MedicineItem } from "../types";

interface ManageMedicinesViewProps {
  medicines: MedicineItem[];
  onAddMedicine: (name: string) => void;
  onDeleteMedicine: (id: string) => void;
  onReorderMedicines: (newOrder: MedicineItem[]) => void;
  onRestoreMedicine: (medicine: MedicineItem) => void;
}

const ManageMedicinesView = ({
  medicines,
  onAddMedicine,
  onDeleteMedicine,
  onReorderMedicines,
  onRestoreMedicine,
}: ManageMedicinesViewProps) => {
  const showToast = useToast();
  const [newMedicineName, setNewMedicineName] = useState("");

  const reorderable = useMemo(
    () =>
      createReorderable<string>({
        onReorder: ({ key, to }) => {
          const from = medicines.findIndex((medicine) => medicine.id === key);
          if (from === -1) return;
          const next = [...medicines];
          const [moved] = next.splice(from, 1);
          if (!moved) return;
          next.splice(to, 0, moved);
          onReorderMedicines(next);
        },
      }),
    [medicines, onReorderMedicines],
  );

  const handleAdd = () => {
    const error = validateMedicineName(medicines, newMedicineName);
    if (error) {
      showToast({ body: error, type: "error" });
      return;
    }
    onAddMedicine(newMedicineName.trim());
    setNewMedicineName("");
  };

  const handleDelete = (medicine: MedicineItem) => {
    onDeleteMedicine(medicine.id);

    let dismiss = () => {};
    dismiss = showToast({
      body: `"${medicine.name}" deleted`,
      autoHideDuration: 6000,
      endContent: (
        <Button
          label="Undo"
          variant="ghost"
          size="sm"
          onClick={() => {
            onRestoreMedicine(medicine);
            dismiss();
          }}
        />
      ),
    });
  };

  return (
    <VStack gap={4} paddingBlockEnd={2}>
      <VStack gap={0.5}>
        <Heading level={1}>Manage medicines</Heading>
        <Text type="supporting">Add, reorder, and manage your medications and supplements.</Text>
      </VStack>

      <Card padding={3}>
        <VStack gap={2}>
          <Text type="label">Add a medicine or supplement</Text>
          <TextInput
            label="Medicine name"
            isLabelHidden
            value={newMedicineName}
            onChange={setNewMedicineName}
            onEnter={handleAdd}
            placeholder="e.g. Vitamin B12, Aspirin, Fish Oil"
          />
          <Button
            label="Add medicine"
            variant="primary"
            icon={<Icon icon={Plus} />}
            width="100%"
            onClick={handleAdd}
          />
        </VStack>
      </Card>

      {medicines.length === 0 ? (
        <EmptyState
          title="No medicines added yet"
          description="Add your first medicine above to get started."
          icon={<Icon icon={Plus} size="lg" />}
        />
      ) : (
        <List
          hasDividers
          density="compact"
          reorderable={reorderable}
          header={
            <VStack gap={0.5}>
              <Text type="label">Your medicines ({medicines.length})</Text>
              <Text type="supporting">Drag the handle to reorder.</Text>
            </VStack>
          }
        >
          {medicines.map((medicine) => (
            <ListItem
              key={medicine.id}
              itemKey={medicine.id}
              label={medicine.name}
              startContent={<Icon icon={Pill} color="secondary" />}
              endContent={
                <IconButton
                  label={`Delete ${medicine.name}`}
                  icon={<Icon icon={Trash2} color="error" />}
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(medicine)}
                />
              }
            />
          ))}
        </List>
      )}
    </VStack>
  );
};

export default ManageMedicinesView;
