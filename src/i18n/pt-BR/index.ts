import { app } from "./app";
import { brief } from "./brief";
import { mcp } from "./mcp";
import { content } from "./content";
import { focus } from "./focus";
import { health } from "./health";
import { integrations } from "./integrations";
import { models } from "./models";
import { reads } from "./reads";
import { protos } from "./protos";
import { steam } from "./steam";
import { tasks } from "./tasks";
import { uiForgeStatus } from "./uiForgeStatus";
import { uiClipAgenda } from "./uiClipAgenda";
import { uiTasksNotes } from "./uiTasksNotes";
import { google } from "./google";
import { weather } from "./weather";
import { system } from "./system";
import { dev } from "./dev";
import { map } from "./map";
import { uiModelsActivity } from "./uiModelsActivity";
import { uiFormats } from "./uiFormats";
import { agents } from "./agents";
import { planner } from "./planner";
import { routines } from "./routines";
import { uiBrowse } from "./uiBrowse";

/** One file per area so features can be translated (and reviewed) independently. */
export const ptBR = { ...app, ...tasks, ...focus, ...content, ...integrations, ...models, ...health, ...steam, ...agents, ...planner, ...routines, ...protos, ...weather, ...system, ...dev, ...map, ...reads, ...uiModelsActivity, ...uiForgeStatus, ...uiClipAgenda, ...uiTasksNotes, ...google, ...uiFormats, ...uiBrowse, ...mcp, ...brief } as const;
