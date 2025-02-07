import type { DummyClient } from './client';
import { no } from './pack';
import type { KickoffData } from './types';

export class GmModule {
  constructor(private readonly parent: DummyClient) {}

  kickoff({ roleName, gid }: KickoffData) {
    const { connection } = this.parent.modules;

    connection.sendCmd(no.CMD_ADMIN_STOP_COMBAT, {
      gid,
    });

    connection.sendCmd(no.CMD_ADMIN_KICKOFF, {
      roleName,
    });
  }

  expose = {
    kickoff: this.kickoff.bind(this),
  };
}
