import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const WP_URL = process.env.WP_URL;
const WP_USER = process.env.WP_USER;
const WP_APP_PASSWORD = process.env.WP_APP_PASSWORD;

const auth = Buffer.from(`${WP_USER}:${WP_APP_PASSWORD}`).toString("base64");

const server = new Server(
  { name: "wp-mcp-proxy", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler({ method: "tools/list" }, async () => {
  const res = await fetch(`${WP_URL}/wp-json/mcp/v1/tools`, {
    headers: { Authorization: `Basic ${auth}` }
  });
  const data = await res.json();
  return { tools: data };
});

server.setRequestHandler({ method: "tools/call" }, async (request) => {
  const res = await fetch(`${WP_URL}/wp-json/mcp/v1/tools/${request.params.name}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(request.params.arguments)
  });
  const data = await res.json();
  return { content: [{ type: "text", text: JSON.stringify(data) }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
