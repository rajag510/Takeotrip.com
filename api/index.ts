import { handleApi } from '../src/lib/api';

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
