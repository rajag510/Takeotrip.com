// The .js suffix is the compiled file. Node ESM does not resolve an extensionless import.
import { handleApi } from '../src/lib/api.js';

export function GET(request: Request) { return handleApi(request); }
export function POST(request: Request) { return handleApi(request); }
export function PUT(request: Request) { return handleApi(request); }
export function PATCH(request: Request) { return handleApi(request); }
export function DELETE(request: Request) { return handleApi(request); }
export function OPTIONS(request: Request) { return handleApi(request); }
export function HEAD(request: Request) { return handleApi(request); }

export default {
  fetch(request: Request) {
    return handleApi(request);
  },
};
