export interface TaskPrompt {
  task_type: string | null;
  task_desc: string | null;
  task_prompt: string | null;
  refresh: number;
  task_end_time: number;
  attrib: number;
  reward: string | null;
  show_name: string | null;
  task_extra_para: string | null;
  task_state: string | null;
}
