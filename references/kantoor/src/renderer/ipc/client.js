import { createRendererRequest, IPC_TYPES } from "@lopsta/electron-ipc";
const queries = new Set([
  "app.status",
  "workspace.openActiveDirectory",
  "users.list",
  "users.paths",
  "settings.read",
  "cases.list",
  "cases.read",
  "cases.open",
  "cases.copyPath",
  "records.copy",
  "records.new",
  "calendar.overview",
  "honorar.summary",
  "timesheet.read",
  "timesheet.evaluate",
  "timesheet.copy",
  "timesheet.entry",
  "documents.list",
  "documents.open",
  "documents.copyPath",
  "documents.copyPaths",
  "documents.inspect",
  "templates.list",
  "templates.lint",
  "templates.open",
  "templates.inspect",
]);
export async function invoke(route, payload = {}) {
  const type =
    queries.has(route) || route.endsWith(".read") || route.endsWith(".search")
      ? IPC_TYPES.QUERY
      : IPC_TYPES.COMMAND;
  const response = await window.lopsta.ipc.invoke(createRendererRequest({ route, type, payload }));
  if (response.META.STATUS !== "SUCCESS") {
    const error = response.PAYLOAD.ERROR;
    throw Object.assign(new Error(error.MESSAGE), { code: error.CODE, details: error.DETAILS });
  }
  return response.PAYLOAD;
}
