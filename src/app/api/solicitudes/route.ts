import {getPropertyById} from '@/lib/propertyMetadata';
import {canRequestVisit, inquiryTypes, isInquiryKind, phonePattern, propertyIdPattern} from '@/lib/web-inquiries';

const invalid = (message: string, status = 400) => Response.json({message}, {status});
const uuid4 = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return invalid('Formato de solicitud inválido.', 415);
  }
  const text = await request.text().catch(() => '');
  if (text.length > 8192) return invalid('La solicitud es demasiado extensa.', 413);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return invalid('Formato de solicitud inválido.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return invalid('Formato de solicitud inválido.');
  const raw = parsed as Record<string, unknown>;
  const read = (key: string) => typeof raw[key] === 'string' ? raw[key].trim() : '';
  const kind = read('kind');
  const requestId = read('requestId');
  const name = read('name');
  const email = read('email');
  const phone = read('phone');
  const propertyId = read('propertyId');
  const propertyType = read('propertyType');
  const address = read('address');
  const message = read('message');

  if (!isInquiryKind(kind) || !uuid4.test(requestId) || read('website')) return invalid('No pudimos validar la solicitud.');
  const startedAt = typeof raw.startedAt === 'number' && Number.isFinite(raw.startedAt) ? raw.startedAt : 0;
  if (startedAt > 0 && Date.now() - startedAt < 1500) {
    return Response.json({ok: true}, {headers: {'Cache-Control': 'no-store'}});
  }
  if (name.length < 2 || name.length > 100 || email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !new RegExp(`^${phonePattern}$`).test(phone)) {
    return invalid('Revisá el nombre, el correo y el teléfono.');
  }
  if (message.length > 800) return invalid('El mensaje debe tener hasta 800 caracteres.');
  if (kind === 'visit' ? !propertyIdPattern.test(propertyId) : !inquiryTypes.includes(propertyType) || !address || address.length > 200) {
    return invalid(kind === 'visit' ? 'La propiedad para la visita no es válida.' : 'Indicá el tipo y la dirección o referencia del inmueble.');
  }

  if (process.env.VERCEL_ENV === 'preview') {
    if (kind === 'visit') {
      const property = await getPropertyById(propertyId);
      if (!property || !canRequestVisit(property)) return invalid('La propiedad ya no está disponible para visitas.', 404);
    }
    return Response.json({preview: true}, {headers: {'Cache-Control': 'no-store'}});
  }

  const key = process.env.RENTIA_WEB_INQUIRIES_KEY;
  const api = process.env.RENTIA_WEB_INQUIRIES_API || (process.env.VERCEL ? '' : 'http://127.0.0.1:3001');
  if (!api || !key) return invalid('El formulario no está disponible en este momento.', 503);
  try {
    const forwardHeaders: Record<string, string> = {'Content-Type': 'application/json', 'x-api-key': key};
    for (const h of ['user-agent', 'referer', 'origin', 'x-forwarded-for']) {
      const v = request.headers.get(h);
      if (v) forwardHeaders[h] = v;
    }
    const response = await fetch(new URL('/api/v1/crm/web-inquiries', api), {
      method: 'POST',
      headers: forwardHeaders,
      body: JSON.stringify({
        requestId, kind, name, email, phone, message,
        ...(kind === 'visit' ? {propertyId} : {propertyType, address}),
      }),
      signal: AbortSignal.timeout(8000),
      cache: 'no-store',
      redirect: 'error',
    });
    if (response.status === 404) return invalid('La propiedad ya no está disponible para visitas.', 404);
    if (response.status === 429) return invalid('Hay demasiados intentos. Probá de nuevo en unos minutos.', 429);
    if (!response.ok || (await response.json()).ok !== true) return invalid('No pudimos confirmar la recepción. Probá de nuevo.', 502);
    return Response.json({ok: true}, {headers: {'Cache-Control': 'no-store'}});
  } catch {
    return invalid('No pudimos confirmar la recepción. Probá de nuevo.', 502);
  }
}
