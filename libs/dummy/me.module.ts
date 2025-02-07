import type { DummyClient } from './client';
import type { MessageData, no } from './pack';

export class Me {
  isInswitchServer = false;

  loginTimer: NodeJS.Timeout | null = null;

  constructor(private readonly parent: DummyClient) {}

  onDialogOk(_data: MessageData<no.MSG_DIALOG_OK>) {
    // TODO: 完善
    void 0;
  }

  onNotifyMiscEx(_data: MessageData<no.MSG_NOTIFY_MISC_EX>) {
    // TODO: 完善
    void 0;
  }

  destoryClient() {
    if (this.loginTimer) {
      clearTimeout(this.loginTimer);
      this.loginTimer = null;
    }
  }
}
