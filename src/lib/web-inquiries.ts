export const inquiryCopy = {
  sell: {title: 'Vendé tu propiedad', button: 'Enviar solicitud de venta', description: 'Contanos qué inmueble querés vender y te contactamos para conversar los próximos pasos.'},
  appraise: {title: 'Solicitá una tasación', button: 'Solicitar tasación', description: 'Compartí los datos básicos del inmueble para que nuestro equipo pueda orientarte.'},
  visit: {title: 'Coordiná una visita', button: 'Solicitar visita', description: 'Dejanos tus datos y tu disponibilidad. El equipo confirmará el horario con vos.'},
} as const;

export type InquiryKind = keyof typeof inquiryCopy;

export const inquiryTypes = ['Casa', 'Departamento', 'Lote o terreno', 'Local u oficina', 'Otro'];
export const phonePattern = '(?=(?:[^0-9]*[0-9]){7})[+0-9(). \\-]{7,32}';
export const propertyIdPattern = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;

export function isInquiryKind(value: unknown): value is InquiryKind {
  return value === 'sell' || value === 'appraise' || value === 'visit';
}

export function canRequestVisit(property: {_id?: string; status?: string; publishForSale?: boolean; publishForRent?: boolean}) {
  return typeof property._id === 'string' && propertyIdPattern.test(property._id) &&
    property.status === 'DISPONIBLE' && Boolean(property.publishForSale || property.publishForRent);
}

export function inquiryHref(kind: InquiryKind, propertyId?: string) {
  const params = new URLSearchParams({solicitud: kind});
  if (propertyId) params.set('propiedad', propertyId);
  return `/contact?${params}`;
}
