import { readFileSync } from 'node:fs';
import { Ajv } from 'ajv';
import { parse } from 'yaml';

type Node = Record<string, unknown>;

const spec = parse(readFileSync(new URL('../test/contract/openapi.bundle.yaml', import.meta.url), 'utf8')) as {
  paths: Record<string, Node>;
};

const ajv = new Ajv({ strict: false, validateFormats: false, allErrors: true });
ajv.addSchema(spec, 'spec');

const verbs = ['get', 'post', 'patch', 'delete'];

export const specOperations = Object.entries(spec.paths).flatMap(([path, item]) =>
  verbs.filter((verb) => verb in item).map((verb) => `${verb.toUpperCase()} ${path}`),
);

/** The spec operation that a request path belongs to; literal paths win over templated ones. */
export function specOperationOf(method: string, requestPath: string): string {
  const path = requestPath.split('?')[0] ?? '';
  const match = Object.keys(spec.paths)
    .sort((a, b) => a.split('{').length - b.split('{').length)
    .find((candidate) => new RegExp(`^${candidate.replace(/\{[^}]+\}/g, '[^/]+')}$`).test(path));
  return `${method} ${match ?? path}`;
}

/** Validates `value` against the request body or the response schema of one operation. */
export function schemaErrors(operation: string, part: 'requestBody' | string, value: unknown): string[] {
  const [method = '', path = ''] = operation.split(' ');
  const segments = ['paths', path, method.toLowerCase()];
  segments.push(...(part === 'requestBody' ? ['requestBody'] : ['responses', part]));
  segments.push('content', 'application/json', 'schema');
  if (resolve(segments) === undefined) return [`${operation} ${part}: no JSON schema in the spec`];
  const validate = ajv.compile({ $ref: `spec#/${segments.map(toPointer).join('/')}` });
  if (validate(value)) return [];
  return (validate.errors ?? []).map((error) => `${operation} ${part} ${error.instancePath} ${error.message}`);
}

function resolve(segments: string[]): unknown {
  return segments.reduce<unknown>((node, segment) => (node as Node | undefined)?.[segment], spec);
}

function toPointer(segment: string): string {
  return encodeURIComponent(segment.replace(/~/g, '~0').replace(/\//g, '~1'));
}
