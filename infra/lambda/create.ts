import { z } from 'zod';
import { corsHeaders, nanoid, sha256Hex, validUrl } from './util.js';
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE_NAME = process.env.TABLE_NAME as string;
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS as string;
const DOMAIN_BASE = process.env.DOMAIN_BASE as string;

const CreateSchema = z.object({
  targetUrl: z.string(),
  expiresAtIso: z.string().optional(),
  requireId: z.boolean().optional(),
  identifier: z.string().optional()
});

export const handler = async (event: any) => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: corsHeaders(event.headers?.origin, ALLOWED_ORIGINS), body: '' };
  try {
    const origin = event.headers?.origin;
    const body = JSON.parse(event.body || '{}');
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) return { statusCode: 400, headers: corsHeaders(origin, ALLOWED_ORIGINS), body: JSON.stringify({ error: 'Invalid input' }) };
    const { targetUrl, expiresAtIso, requireId, identifier } = parsed.data;
    if (!validUrl(targetUrl)) return { statusCode: 400, headers: corsHeaders(origin, ALLOWED_ORIGINS), body: JSON.stringify({ error: 'Invalid URL' }) };

    let expiresAtEpoch: number | undefined;
    if (expiresAtIso) {
      const t = Date.parse(expiresAtIso);
      if (isNaN(t)) return { statusCode: 400, headers: corsHeaders(origin, ALLOWED_ORIGINS), body: JSON.stringify({ error: 'Invalid expiry' }) };
      expiresAtEpoch = Math.floor(t/1000);
    }

    let idSalt: string | undefined;
    let idDigest: string | undefined;
    if (requireId) {
      if (!identifier) return { statusCode: 400, headers: corsHeaders(origin, ALLOWED_ORIGINS), body: JSON.stringify({ error: 'Identifier required' }) };
      idSalt = nanoid(8);
      idDigest = sha256Hex(idSalt + '|' + identifier);
    }

    const code = nanoid(7);
    const createdAt = new Date().toISOString();
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: { pk: code, target: targetUrl, createdAt, expiresAtEpoch, idSalt, idDigest }, ConditionExpression: 'attribute_not_exists(pk)'}));

    const base = DOMAIN_BASE || `https://${event.requestContext.domainName}/${event.requestContext.stage}`;
    const shortUrl = `${base}/r/${code}`;
    const msg = encodeURIComponent(`Check this link: ${shortUrl}`);
    const whatsappShareUrl = `https://wa.me/?text=${msg}`;

    return { statusCode: 201, headers: { 'Content-Type':'application/json', ...corsHeaders(origin, ALLOWED_ORIGINS) }, body: JSON.stringify({ code, shortUrl, whatsappShareUrl, expiresAtIso: expiresAtIso || null, requireId: !!requireId }) };
  } catch (e: any) {
    return { statusCode: 500, headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ error: 'Internal error' }) };
  }
};
