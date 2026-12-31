import { Button, Card, CardBody, Divider } from "@heroui/react";
import { IoWarningOutline } from "react-icons/io5";
import { IGetAllAlianzaRes } from "@/core/AlianzasEstrategicas/domain/get-all-alianzas";
import { useAlianzasStore } from "@/app/shared/alianzas.store";
import { toast } from "sonner";

interface Props {
  alianza: IGetAllAlianzaRes;
  onClose: () => void;
}

export const ConfirmDelete = ({ alianza, onClose }: Props) => {
  const { deleteAlianza, getAllAlianzas } = useAlianzasStore();

  const handleDelete = async () => {
    try {
      await deleteAlianza(alianza._id);
      toast.success("Alianza eliminada correctamente");
      await getAllAlianzas();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("No se pudo eliminar la alianza");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-100">
          <IoWarningOutline className="text-2xl text-danger" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-danger">Confirmar eliminación</h3>
          <p className="text-sm text-default-500">Esta acción no se puede deshacer</p>
        </div>
      </div>

      <Divider />

      <Card className="bg-default-50 shadow-none border border-default-200">
        <CardBody className="py-3">
          <p className="text-sm text-default-700">
            ¿Estás seguro de que deseas eliminar la alianza{" "}
            <span className="font-semibold text-foreground">&quot;{alianza.nombre}&quot;</span>?
          </p>
          {alianza.consecutivo && (
            <p className="text-xs text-default-500 mt-2">
              Consecutivo: {alianza.consecutivo}
            </p>
          )}
        </CardBody>
      </Card>

      <div className="flex gap-3 justify-end pt-2">
        <Button color="default" variant="flat" onPress={onClose}>
          Cancelar
        </Button>
        <Button color="danger" onPress={handleDelete}>
          Eliminar alianza
        </Button>
      </div>
    </div>
  );
};
