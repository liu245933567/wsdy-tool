import type { DummyClient } from './client';
import type { KickoffData } from './types';
import { no } from './pack';
import { ClientModule } from './module';

export class GmModule extends ClientModule {
  constructor(parent: DummyClient) {
    super(parent);
  }

  /**
   * 踢下线
   */
  kickoff({ roleName, gid }: KickoffData) {
    const { connection } = this.parent.modules;

    connection.sendCmd(no.CMD_ADMIN_STOP_COMBAT, {
      gid,
    });

    connection.sendCmd(no.CMD_ADMIN_KICKOFF, {
      roleName,
    });
  }

  /**
   * 发送系统消息
   */
  tellEx(data: { name: string; gid: string; content: string }) {
    const { connection } = this.parent.modules;

    connection.sendCmd(no.CMD_FRIEND_TELL_EX, data);
  }

  /**
   * 封闭角色
   */
  blockUser(data: { name: string; gid: string; time: number; reason: string }) {
    const { connection } = this.parent.modules;

    connection.sendCmd(no.CMD_ADMIN_BLOCK_USER, data);
  }

  expose = {
    kickoff: this.kickoff.bind(this),
    tellEx: this.tellEx.bind(this),
    blockUser: this.blockUser.bind(this),
  };
}
