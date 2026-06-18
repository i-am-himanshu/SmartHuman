import { OpenAIAgentsProvider } from "@corsair-dev/mcp";
import { Agent, OpenAIChatCompletionsModel, run, tool } from "@openai/agents";
import { corsair } from "../corsair";
import OpenAI from "openai";

const provider = new OpenAIAgentsProvider();

const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

const model = new OpenAIChatCompletionsModel(client, "gemini-3.1-flash-lite");

export async function runCorsairAgent(prompt: string, userID: string) {
  const tools = provider.build({
    corsair: corsair.withTenant(userID),
    tenantId: userID,
    tool,
  });

  const agent = new Agent({
    name: "corsair-agent",
    model,
    instructions:
      "You have access to Corsair tools. Use list_operations to discover available APIs, get_schema to understand required arguments, and run_script to execute them. When referencing resources (like channels), always use their ID, not their name.",
    tools,
  });

  const result = await run(agent, prompt);

  return result.finalOutput;
}
