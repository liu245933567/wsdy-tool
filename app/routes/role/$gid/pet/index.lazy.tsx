import { useCallback, useState } from 'react';
import { UserContainerDataContentEditor } from '@/biz-component/pet-editor';
import { ContainerPetList } from '@/biz-component/pet-list';
import { EditPet, SendPet } from '@/components/send-pet';
import { trpc, trpcQueryUtils } from '@/trpc';
import { Button } from '@heroui/react';
import { createLazyFileRoute } from '@tanstack/react-router';
import type { PetInfoPayloadSchema } from '@wdt/schema';

export const Route = createLazyFileRoute('/role/$gid/pet/')({
  component: RouteComponent,
});

function RouteComponent() {
  const { gid } = Route.useParams();

  const [editingPet, setEditingPet] = useState<PetInfoPayloadSchema>();

  const petEditMutation = trpc.role.container.petedit.useMutation();
  const petAddMutation = trpc.role.container.petadd.useMutation();
  const renderForm = () => {
    if (editingPet) {
      return (
        <div className="px-1">
          <div className="mb-3 flex items-center justify-between">
            <h5 className="font-semibold">编辑宠物信息</h5>
            <Button
              className="h-9"
              onPress={() => {
                setEditingPet(undefined);
              }}
            >
              退出编辑
            </Button>
          </div>
          <EditPet
            values={editingPet}
            onSendSuccess={() => {
              void trpcQueryUtils.role.container.info.invalidate();
              setEditingPet(undefined);
            }}
            mutationFn={async ({ records }) => {
              const data = records[0];

              if (!data?.positionId) {
                throw new Error('positionId is required');
              }

              await petEditMutation.mutateAsync({
                gid,
                positionId: data.positionId,
                payload: data,
              });
              return {
                success: true,
              };
            }}
          />
        </div>
      );
    }

    return (
      <SendPet
        mutationFn={async ({ records }) => {
          await petAddMutation.mutateAsync({
            gid,
            pets: records,
          });
          return {
            success: true,
          };
        }}
        onSendSuccess={() => {
          void trpcQueryUtils.role.container.info.invalidate();
          setEditingPet(undefined);
        }}
      />
    );
  };

  const onDataChange = useCallback(() => {
    setEditingPet(undefined);
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div>
        <ContainerPetList
          gid={gid}
          editItem={editingPet}
          onEditChange={setEditingPet}
          onDataChange={onDataChange}
        />
      </div>

      <div>{renderForm()}</div>

      <div className="md:col-span-2 lg:col-span-1">
        <UserContainerDataContentEditor gid={gid} />
      </div>
    </div>
  );
}
