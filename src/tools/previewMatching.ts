import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AiworkpayClient } from '../api/client.js';
import { categorySchema, requirementsSchema } from '../domain/orderRequirements.js';
import { ok, runTool } from './result.js';

/**
 * Before ordering: how many Payworkers could take this order right now, how many match it exactly, and why the others
 * are excluded. Counts and scores only (no identity). Creates nothing, charges nothing.
 */
export function registerPreviewMatching(server: McpServer, deps: { client: AiworkpayClient }): void {
  server.registerTool(
    'preview_matching',
    {
      title: 'Preview which Payworkers can take an order',
      description:
        'Check, before create_mission, whether human Payworkers matching your requirements are available now: ' +
        'returns available, compatible and exact counts, the best compatibility scores (0-100) and the main exclusion reasons ' +
        '(e.g. "device smartphone Samsung Galaxy A14 android ≥ 15 required"). Read-only: nothing is created or charged.',
      inputSchema: {
        budget: z.number().positive().describe('The budget you intend to pay, in your currency.'),
        category: categorySchema.optional(),
        requirements: requirementsSchema.optional(),
      },
      annotations: { title: 'Preview matching', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    (args) =>
      runTool('preview_matching', async () => {
        const preview = await deps.client.previewMatching({ budget: args.budget, category: args.category, requirements: args.requirements });
        return ok({
          ...preview,
          advice:
            preview.compatible === 0
              ? 'Nobody can take this order now: relax a requirement (see exclusions), mark some as required:false, or use dispatch.fallback "open_market".'
              : `${preview.compatible} Payworker(s) can take it; only they will receive the order.`,
        });
      })
  );
}
