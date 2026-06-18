import { OpenAIAgentsProvider } from "@corsair-dev/mcp";
import { Agent, OpenAIChatCompletionsModel, run, tool } from "@openai/agents";
import { corsair } from "../corsair";
import OpenAI from "openai";
import { z } from "zod";

const provider = new OpenAIAgentsProvider();

const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

const model = new OpenAIChatCompletionsModel(client, "gemini-3.1-flash-lite");

type EmailAttachment = {
  name: string;
  type: string;
  size: number;
  buffer: Buffer;
};

function sanitizeHeaderValue(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function sanitizeMimeParameter(value: string) {
  return sanitizeHeaderValue(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function foldBase64(value: string) {
  return value.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

function base64UrlEncode(value: string) {
  return Buffer.from(value, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function buildRawEmail({
  to,
  subject,
  body,
  attachment,
}: {
  to: string;
  subject: string;
  body: string;
  attachment?: EmailAttachment;
}) {
  const eol = "\r\n";
  const headers = [
    `To: ${sanitizeHeaderValue(to)}`,
    `Subject: ${sanitizeHeaderValue(subject)}`,
    "MIME-Version: 1.0",
  ];

  if (!attachment) {
    const message = [
      ...headers,
      'Content-Type: text/plain; charset="UTF-8"',
      "",
      body,
    ].join(eol);

    return base64UrlEncode(message);
  }

  const boundary = `corsair_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2)}`;
  const fileName = sanitizeMimeParameter(attachment.name);
  const contentType =
    sanitizeHeaderValue(attachment.type) || "application/octet-stream";
  const attachmentBase64 = foldBase64(attachment.buffer.toString("base64"));

  const message = [
    ...headers,
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    body,
    "",
    `--${boundary}`,
    `Content-Type: ${contentType}; name="${fileName}"`,
    `Content-Disposition: attachment; filename="${fileName}"`,
    "Content-Transfer-Encoding: base64",
    "",
    attachmentBase64,
    `--${boundary}--`,
    "",
  ].join(eol);

  return base64UrlEncode(message);
}

export async function runCorsairAgent(
  prompt: string,
  userID: string,
  attachment?: EmailAttachment,
) {
  const tenant = corsair.withTenant(userID);
  const corsairTools = provider.build({
    corsair: tenant,
    tenantId: userID,
    tool,
  });

  const sendEmailWithOptionalAttachment = tool({
    name: "send_email_with_optional_attachment",
    description:
      "Send a Gmail email for the current user. Use this for user-composed email sending. If a file was uploaded, this tool automatically attaches it unless the user clearly says not to.",
    parameters: z.object({
      to: z
        .string()
        .min(1)
        .describe("Recipient email address or comma-separated recipient list."),
      subject: z.string().min(1).describe("Email subject."),
      body: z.string().min(1).describe("Plain text email body."),
    }),
    async execute({ to, subject, body }) {
      const raw = buildRawEmail({
        to,
        subject,
        body,
        attachment,
      });
      const message = await tenant.gmail.api.messages.send({ raw });

      return {
        ok: true,
        messageId: message.id ?? null,
        attachedFile: attachment
          ? {
              name: attachment.name,
              type: attachment.type,
              size: attachment.size,
            }
          : null,
      };
    },
  });

  const agent = new Agent({
    name: "corsair-agent",
    model,
    instructions: [
      "You have access to Corsair tools. Use list_operations to discover available APIs, get_schema to understand required arguments, and run_script to execute them. When referencing resources (like channels), always use their ID, not their name.",
      "For user-composed email sending, use send_email_with_optional_attachment instead of calling Gmail messages.send directly.",
      "If an uploaded file is available and the user asks to send an email, include the attachment unless the user clearly says not to.",
      "If a send-email request is missing to, subject, or body, ask a concise follow-up question instead of sending.",
      "Use normal Corsair tools for non-send Gmail and calendar tasks.",
      attachment
        ? `An uploaded attachment is available to send: ${attachment.name} (${attachment.type}, ${attachment.size} bytes).`
        : "No uploaded attachment is available for this request.",
    ].join("\n"),
    tools: [...corsairTools, sendEmailWithOptionalAttachment],
  });

  const result = await run(agent, prompt);

  return result.finalOutput;
}
