import { hasClickUpDisplayName } from "@/lib/people/hiddenPeople";
import { clickup } from "./client";
import { clickupPathId } from "./ids";
import type {
  ClickUpTask,
  ClickUpTasksResponse,
  TaskCreatePayload,
  TaskUpdatePayload,
} from "@/types/clickup";

const TASK_QUERY =
  "subtasks=true&include_closed=true&include_markdown_description=false";
const MAX_PAGES = 50;

/** Drop assignees who have no username or no email before tasks reach the UI. */
function withoutIncompleteAssignees(task: ClickUpTask): ClickUpTask {
  const assignees = (task.assignees ?? []).filter((a) => hasClickUpDisplayName(a));
  if (task.assignees && assignees.length === task.assignees.length) return task;
  return { ...task, assignees };
}

async function paginateTasks(path: string): Promise<ClickUpTask[]> {
  const tasks: ClickUpTask[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await clickup<ClickUpTasksResponse>(`${path}&page=${page}`);
    tasks.push(...(data.tasks ?? []).map(withoutIncompleteAssignees));
    if (data.last_page) break;
  }
  return tasks;
}

export async function getTasksInList(listId: string): Promise<ClickUpTask[]> {
  const id = clickupPathId(listId);
  return paginateTasks(`/list/${id}/task?${TASK_QUERY}`);
}

export async function getTasksForAssignee(
  teamId: string,
  userId: string,
): Promise<ClickUpTask[]> {
  const team = clickupPathId(teamId);
  const user = clickupPathId(userId);
  return paginateTasks(
    `/team/${team}/task?${TASK_QUERY}&assignees[]=${user}`,
  );
}

export async function getMilestoneTasks(
  teamId: string,
): Promise<ClickUpTask[]> {
  const team = clickupPathId(teamId);
  return paginateTasks(`/team/${team}/task?${TASK_QUERY}&custom_items[]=1`);
}

export async function updateTask(taskId: string, payload: TaskUpdatePayload) {
  const task = await clickup<ClickUpTask>(`/task/${clickupPathId(taskId)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return withoutIncompleteAssignees(task);
}

export async function createTask(listId: string, payload: TaskCreatePayload) {
  const task = await clickup<ClickUpTask>(`/list/${clickupPathId(listId)}/task`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return withoutIncompleteAssignees(task);
}

export async function deleteTask(taskId: string) {
  await clickup<void>(`/task/${clickupPathId(taskId)}`, { method: "DELETE" });
}
