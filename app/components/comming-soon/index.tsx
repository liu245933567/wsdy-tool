/**
 * 敬请期待
 */
import { Icon } from "@iconify-icon/react";
import { Card, CardBody, CardHeader, Divider } from "@nextui-org/react";

export const CommingSoon = () => {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-4">
      <Card className="max-w-md">
        <CardHeader className="flex justify-center gap-3 p-5">
          <Icon
            className="h-8 w-8 text-primary"
            width={28}
            icon="mdi:clock-outline"
          />
          <div className="flex flex-col">
            <p className="text-xl font-bold">功能开发中</p>
          </div>
        </CardHeader>
        <Divider />
        <CardBody className="py-8 text-center">
          <p className="text-default-600 text-lg">该功能暂未开放，敬请期待~</p>
        </CardBody>
      </Card>
    </div>
  );
};
