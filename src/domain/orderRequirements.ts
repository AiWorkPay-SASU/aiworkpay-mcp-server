import { z } from 'zod';

/**
 * aiworkpay.order.v1 requirements, as the AIWorkPay API accepts them (backend lib/orderSpec.ts is the authority and
 * re-validates everything). Hard requirements (required: true, the default) exclude a Payworker who lacks them; soft
 * ones only change the ranking. With the dispatch engine on, only matching Payworkers receive the order.
 */
const code = z.string().trim().toLowerCase().min(1).max(60).regex(/^[a-z0-9][a-z0-9._+-]*$/);

export const requirementsSchema = z
  .object({
    skills: z.array(z.object({ code, minLevel: z.number().int().min(1).max(5).optional(), required: z.boolean().optional() }).strict()).max(20).optional(),
    languages: z.array(z.object({ code: z.string().regex(/^[a-z]{2}$/), minLevel: z.enum(['a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'native']).optional(), required: z.boolean().optional() }).strict()).max(10).optional(),
    devices: z
      .array(
        z.object({
          kind: z.enum(['smartphone', 'tablet', 'computer', 'camera', 'vehicle', 'other']).optional(),
          brand: z.string().max(60).optional(),
          model: z.string().max(80).optional(),
          os: z.enum(['android', 'ios', 'windows', 'macos', 'linux', 'other']).optional(),
          minOsVersion: z.string().regex(/^\d+(\.\d+){0,2}$/).optional(),
          maxOsVersion: z.string().regex(/^\d+(\.\d+){0,2}$/).optional(),
          required: z.boolean().optional(),
        }).strict()
      )
      .max(10)
      .optional(),
    software: z.array(code).max(20).optional(),
    certifications: z.array(z.string().min(1).max(120)).max(10).optional(),
    location: z
      .object({
        mode: z.enum(['remote', 'country', 'onsite']),
        country: z.string().regex(/^[A-Za-z]{2}$/).optional(),
        latitude: z.number().min(-90).max(90).optional(),
        longitude: z.number().min(-180).max(180).optional(),
        radiusKm: z.number().int().min(1).max(500).optional(),
      })
      .strict()
      .optional(),
    verifiedOnly: z.boolean().optional(),
    estimatedMinutes: z.number().int().min(1).optional(),
    confidentiality: z.enum(['public', 'standard', 'confidential']).optional(),
    proofFormats: z.array(z.enum(['text', 'report', 'screenshot', 'photo', 'video', 'audio', 'document', 'file', 'json', 'attestation'])).max(10).optional(),
    dispatch: z
      .object({
        mode: z.enum(['individual', 'group', 'progressive']).optional(),
        waveSize: z.number().int().min(1).max(50).optional(),
        offerTtlMinutes: z.number().int().min(2).max(1440).optional(),
        maxWaves: z.number().int().min(1).max(10).optional(),
        fallback: z.enum(['notify', 'open_market']).optional(),
        allowCounterOffer: z.boolean().optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

export type Requirements = z.infer<typeof requirementsSchema>;

export const acceptanceCriteriaSchema = z
  .array(z.object({ id: z.string().min(1).max(40), description: z.string().min(3).max(500), check: z.enum(['manual', 'proof_present', 'json_field', 'screenshot', 'other']).optional() }).strict())
  .max(30);

export const categorySchema = z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9_-]*$/).min(2).max(60);
