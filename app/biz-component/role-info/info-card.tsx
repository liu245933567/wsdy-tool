"use client";

import type { SubmitHandler } from "react-hook-form";
import React, { useEffect } from "react";
import { ControllerInput, ControllerSelect } from "@/components";
import { CLAZZ, GENDER, RISE_TYPE } from "@/config";
import { trpc } from "@/trpc";
import { cn, pointsToYearsDaysPoints } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@iconify/react";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Divider,
  SelectItem,
  Skeleton,
} from "@nextui-org/react";
import { EditRoleInfoPayload } from "@wdt/schema";
import { pick } from "lodash-es";
import numeral from "numeral";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

interface CellValueProps {
  label: string;
  value?: React.ReactNode;
  isEditing?: boolean;
  editorRender?: () => React.ReactNode;
  children?: React.ReactNode;
}

export const CellValue = ({
  label,
  value,
  children,
  isEditing,
  editorRender,
  ...props
}: CellValueProps) => {
  return (
    <div className="flex items-center justify-between" {...props}>
      <div className="text-small text-default-500">{label}</div>
      {isEditing && editorRender ? (
        <div>{editorRender()}</div>
      ) : (
        <div className="flex h-8 items-center text-small font-medium">
          {value ?? children ?? "无"}
        </div>
      )}
    </div>
  );
};

CellValue.displayName = "CellValue";

export const InfoCrad = ({ gid }: { gid: string }) => {
  const roleInfoQuery = trpc.role.info.useQuery({ gid });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<EditRoleInfoPayload>({
    resolver: zodResolver(EditRoleInfoPayload),
  });

  const editRoleInfoMutation = trpc.role.infoEdit.useMutation({
    onSuccess: () => {
      toast.success("修改成功");
      void roleInfoQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || "修改失败");
    },
  });

  useEffect(() => {
    if (roleInfoQuery.data) {
      reset(
        pick(roleInfoQuery.data, [
          "level",
          "ability",
          "gender",
          "clazz",
          "riseType",
          "yuanBabyLevel",
          "consumptions",
          "silverCoin",
          "cash",
          "coupon",
        ]),
      );
    }
  }, [roleInfoQuery.data, reset]);

  const onSubmit: SubmitHandler<EditRoleInfoPayload> = (data) =>
    editRoleInfoMutation.mutate({ gid, payload: data });

  const [isEditing, setIsEditing] = React.useState(false);

  if (roleInfoQuery.isLoading || !roleInfoQuery.data) {
    return <Skeleton className="h-96 w-full rounded-lg" />;
  }

  const info = roleInfoQuery.data;

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card className="p-2">
        <CardHeader className="justify-between pb-0">
          <div className="flex items-center">角色信息</div>
          <div className="flex gap-2">
            <Button
              size="sm"
              onPress={() => {
                void roleInfoQuery.refetch();
              }}
              isIconOnly
            >
              <Icon icon="material-symbols:refresh" width={24} />
            </Button>
          </div>
        </CardHeader>
        <CardBody className="flex flex-col gap-2">
          <Divider />
          <CellValue
            label="等级"
            value={`Lv.${info.level}`}
            isEditing={isEditing}
            editorRender={() => (
              <ControllerInput
                control={control}
                name="level"
                aria-labelledby="等级"
                size="sm"
                type="number"
                className="w-40"
              />
            )}
          />
          <CellValue
            label="门派"
            value={CLAZZ[info.clazz]}
            isEditing={isEditing}
            editorRender={() => (
              <ControllerSelect
                control={control}
                placeholder="选择门派"
                name="clazz"
                className="w-40"
                aria-labelledby="门派"
                type="number"
                size="sm"
              >
                {Object.entries(CLAZZ).map(([k, v]) => (
                  <SelectItem key={k}>{v}</SelectItem>
                ))}
              </ControllerSelect>
            )}
          />
          <CellValue
            label="性别"
            value={GENDER[info.gender]}
            isEditing={isEditing}
            editorRender={() => (
              <ControllerSelect
                control={control}
                name="gender"
                type="number"
                className="w-40"
                aria-labelledby="门派"
                size="sm"
              >
                {Object.entries(GENDER).map(([k, v]) => (
                  <SelectItem key={k}>{v}</SelectItem>
                ))}
              </ControllerSelect>
            )}
          />
          <CellValue
            label="道行"
            value={pointsToYearsDaysPoints(info.ability)}
            isEditing={isEditing}
            editorRender={() => (
              <ControllerInput
                control={control}
                name="ability"
                size="sm"
                type="number"
                className="w-40"
                valueFormat={(val) =>
                  val === undefined ? val : Math.ceil(val / 360)
                }
                changeFormat={(val) => (val === undefined ? val : val * 360)}
                endContent="年"
              />
            )}
          />
          <CellValue
            label="飞升类型"
            isEditing={isEditing}
            value={info.riseType ? RISE_TYPE[info.riseType] : undefined}
            editorRender={
              info.riseType === undefined ||
              (info.riseType !== 3 && info.riseType !== 4)
                ? undefined
                : () => (
                    <ControllerSelect
                      control={control}
                      name="riseType"
                      type="number"
                      className="w-40"
                      aria-labelledby="仙魔"
                      size="sm"
                    >
                      {Object.entries(RISE_TYPE).map(([key, label]) => (
                        <SelectItem key={key}>{label}</SelectItem>
                      ))}
                    </ControllerSelect>
                  )
            }
          />
          <CellValue
            label="元婴等级"
            value={info.yuanBabyLevel ? `Lv.${info.yuanBabyLevel}` : undefined}
            isEditing={isEditing}
            editorRender={
              info.yuanBabyLevel === undefined
                ? undefined
                : () => (
                    <ControllerInput
                      control={control}
                      name="yuanBabyLevel"
                      aria-labelledby="元婴等级"
                      size="sm"
                      type="number"
                      className="w-40"
                    />
                  )
            }
          />
          <CellValue
            label="消费积分"
            value={info.consumptions ? info.consumptions : undefined}
            isEditing={isEditing}
            editorRender={
              info.consumptions === undefined
                ? undefined
                : () => (
                    <ControllerInput
                      control={control}
                      name="consumptions"
                      aria-labelledby="消费积分"
                      size="sm"
                      type="number"
                      className="w-40"
                    />
                  )
            }
          />
          <CellValue
            label="银元宝"
            value={
              info.silverCoin
                ? // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
                  numeral(info.silverCoin).format("0,0")
                : undefined
            }
            isEditing={isEditing}
            editorRender={
              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              info.silverCoin === undefined
                ? undefined
                : () => (
                    <ControllerInput
                      control={control}
                      name="silverCoin"
                      aria-labelledby="银元宝"
                      size="sm"
                      type="number"
                      className="w-40"
                    />
                  )
            }
          />
          <CellValue
            label="现金"
            // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
            value={info.cash ? numeral(info.cash).format("0,0") : undefined}
            isEditing={isEditing}
            editorRender={
              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              info.cash === undefined
                ? undefined
                : () => (
                    <ControllerInput
                      control={control}
                      name="cash"
                      aria-labelledby="现金"
                      size="sm"
                      type="number"
                      className="w-40"
                    />
                  )
            }
          />
          <CellValue
            label="代金券"
            // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
            value={info.coupon ? numeral(info.coupon).format("0,0") : undefined}
            isEditing={isEditing}
            editorRender={
              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              info.coupon === undefined
                ? undefined
                : () => (
                    <ControllerInput
                      control={control}
                      name="coupon"
                      aria-labelledby="代金券"
                      size="sm"
                      type="number"
                      className="w-40"
                    />
                  )
            }
          />
        </CardBody>
        <CardFooter className="flex gap-2">
          <Button
            size="sm"
            onClick={() => {
              setIsEditing(!isEditing);
            }}
            isDisabled={isSubmitting}
            className={cn({
              "w-full": !isEditing,
            })}
            {...(isEditing
              ? {
                  color: "danger",
                  variant: "bordered",
                }
              : {
                  color: "primary",
                })}
          >
            {isEditing ? "取消" : "进入编辑"}
          </Button>
          <Button
            type="submit"
            size="sm"
            color="primary"
            className={cn("w-full", {
              hidden: !isEditing,
            })}
            isLoading={isSubmitting}
          >
            保存
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
};
