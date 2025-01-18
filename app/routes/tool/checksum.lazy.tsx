import { AdbAccountVerify } from "@/biz-component/checksum/adb-account";
import { CustomVerify } from "@/biz-component/checksum/custom-verify";
import { MailVerify } from "@/biz-component/checksum/mail-verify";
import { UserCarryVerify } from "@/biz-component/checksum/user-carry-verify";
import { UserDataVerify } from "@/biz-component/checksum/user-data-verify";
import { Tab, Tabs } from "@nextui-org/react";
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/tool/checksum")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <Tabs>
      <Tab title="user_carry" key="user_carry">
        <UserCarryVerify />
      </Tab>

      <Tab title="user_data" key="user_data">
        <UserDataVerify />
      </Tab>

      <Tab title="mail" key="mail">
        <MailVerify />
      </Tab>

      <Tab title="account(adb)" key="adb-account">
        <AdbAccountVerify />
      </Tab>

      <Tab title="自定义" key="custom">
        <CustomVerify />
      </Tab>
    </Tabs>
  );
}
