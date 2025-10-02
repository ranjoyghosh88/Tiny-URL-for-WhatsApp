import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";
import { sha256Hex } from './util.js';

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE_NAME = process.env.TABLE_NAME as string;

export const handler = async (event: any) => {
  const code = event.pathParameters?.code;
  if (!code) return { statusCode: 400, body: 'Bad Request' };

  const res = await ddb.send(new GetCommand({ TableName: TABLE_NAME, Key: { pk: code } }));
  const item = res.Item as any;
  if (!item) return { statusCode: 404, body: 'Not Found' };

  if (item.expiresAtEpoch && Math.floor(Date.now()/1000) > item.expiresAtEpoch) return { statusCode: 410, body: 'Link expired' };

  if (item.idDigest) {
    const given = event.queryStringParameters?.id;
    if (!given) return { statusCode: 401, body: 'Identifier required' };
    const digest = sha256Hex(item.idSalt + '|' + given);
    if (digest !== item.idDigest) return { statusCode: 401, body: 'Identifier invalid' };
  }

  return { statusCode: 302, headers: { Location: item.target } };
};
